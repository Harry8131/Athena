import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId, updateUser } from "@/lib/db/queries/users";
import {
  answerDailyQuestProblem,
  updateQuestStatus,
  getQuestOwnerId,
  getQuestProblemCorrectOption,
} from "@/lib/db/queries/daily-quest";
import {
  getSubsectionSkill,
  upsertSubsectionSkill,
  getSubtopicSectionCategory,
} from "@/lib/db/queries/subsection-skills";
import { updateSkillAfterAnswer } from "@/lib/adaptive/engine";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json();
  const {
    questProblemId,
    questId,
    selectedOption,
    responseTimeMs,
    subtopicId,
    difficultyLevel,
    wrongAttemptCount,
  } = body as {
    questProblemId: string;
    questId: string;
    selectedOption: number;
    responseTimeMs: number;
    subtopicId: string;
    difficultyLevel: number;
    wrongAttemptCount?: number;
  };

  if (!questProblemId || !questId || selectedOption == null) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // Ownership check: verify quest belongs to this user and problem belongs to quest
  const questOwnerId = await getQuestOwnerId(questId);

  if (!questOwnerId || questOwnerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Server-side correctness check — never trust client's isCorrect
  const correctOption = await getQuestProblemCorrectOption(questProblemId, questId);

  if (correctOption === null) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  }

  const serverIsCorrect = selectedOption === correctOption;

  // Record the answer
  const updatedProblem = await answerDailyQuestProblem(
    questProblemId,
    selectedOption,
    serverIsCorrect,
    responseTimeMs,
    wrongAttemptCount
  );

  // Mark quest as in_progress if it was pending
  await updateQuestStatus(questId, "in_progress");

  // Update subsection skills
  let xpEarned = 0;
  try {
    // Get section category for this subtopic
    const sectionCategory = await getSubtopicSectionCategory(subtopicId);

    if (sectionCategory) {
      const skill = await getSubsectionSkill(user.id, subtopicId);
      if (skill) {
        const mutations = updateSkillAfterAnswer(
          skill,
          serverIsCorrect,
          difficultyLevel
        );
        xpEarned = mutations.xp - skill.xp;

        await upsertSubsectionSkill(user.id, subtopicId, sectionCategory, {
          level: mutations.level,
          xp: mutations.xp,
          totalAttempts: mutations.totalAttempts,
          correctAttempts: mutations.correctAttempts,
          last10: mutations.last10,
          streakCorrect: mutations.streakCorrect,
          streakWrong: mutations.streakWrong,
          lastSeenAt: mutations.lastSeenAt,
        });

        // Re-fetch user to avoid stale totalXp under concurrent requests
        if (xpEarned > 0) {
          const freshUser = await getUserByClerkId(clerkId);
          await updateUser(clerkId, {
            totalXp: (freshUser?.totalXp ?? 0) + xpEarned,
          });
        }
      }
    }
  } catch (e) {
    console.error("Failed to update subsection skills:", e);
  }

  return NextResponse.json({
    problem: updatedProblem,
    xpEarned,
    isCorrect: serverIsCorrect,
  });
}
