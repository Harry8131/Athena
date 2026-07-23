import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import {
  getLastCompletedAttemptDate,
  abandonInProgressAttempts,
  createMcatAttempt,
  getTopicIdsBySlugs,
  getSubtopicIdsByTopicIds,
  getMcatProblemIdsForSubtopics,
  insertMcatAnswers,
} from "@/lib/db/queries/full-mcat";
import { MCAT_SECTIONS, SECTION_ORDER, MCAT_COOLDOWN_MS, McatSection } from "@/lib/mcat-sections";
import { NextResponse } from "next/server";

export async function POST() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Check cooldown
  const lastAttempt = await getLastCompletedAttemptDate(user.id);

  if (lastAttempt?.completed_at) {
    const elapsed = Date.now() - new Date(lastAttempt.completed_at).getTime();
    if (elapsed < MCAT_COOLDOWN_MS) {
      const nextDate = new Date(new Date(lastAttempt.completed_at).getTime() + MCAT_COOLDOWN_MS);
      return NextResponse.json({ error: "cooldown", nextAvailable: nextDate.toISOString() }, { status: 429 });
    }
  }

  // Abandon any in-progress attempt
  await abandonInProgressAttempts(user.id);

  // Create new attempt
  const attempt = await createMcatAttempt(user.id);

  function shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Select random questions per section
  const allAnswers: any[] = [];

  for (const section of SECTION_ORDER) {
    const config = MCAT_SECTIONS[section as McatSection];

    // Get subtopic IDs for this section's topics
    const topicIds = await getTopicIdsBySlugs(config.topicSlugs as unknown as string[]);
    const subtopicIds = await getSubtopicIdsByTopicIds(topicIds);

    // Fetch more than needed, then randomly pick
    const problemIds = await getMcatProblemIdsForSubtopics(subtopicIds, config.questions * 5);

    const shuffled = shuffle(problemIds);
    const picked = shuffled.slice(0, config.questions);

    picked.forEach((problemId: string, idx: number) => {
      allAnswers.push({
        attempt_id: attempt.id,
        problem_id: problemId,
        section,
        order_index: idx,
      });
    });
  }

  await insertMcatAnswers(allAnswers);

  return NextResponse.json({ attemptId: attempt.id });
}
