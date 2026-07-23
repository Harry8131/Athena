import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId, updateUser } from "@/lib/db/queries/users";
import { saveMcatQuizSession, getProblemDifficultyLevels } from "@/lib/db/queries/mcat-quiz";
import { insertQuizQuestionEvents } from "@/lib/db/queries/tracking";
import {
  getSubsectionSkill,
  upsertSubsectionSkill,
  initializeAllSkills,
  getSubtopicSectionCategory,
} from "@/lib/db/queries/subsection-skills";
import { getRecentSessions } from "@/lib/db/queries/sessions";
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
  const { subtopicId, score, totalQuestions, timeElapsedSeconds, answers, events } =
    body as {
      subtopicId: string;
      score: number;
      totalQuestions: number;
      timeElapsedSeconds: number;
      answers: {
        problemId: string;
        selectedOption: number;
        isCorrect: boolean;
        responseTimeMs?: number;
        wrongCount?: number;
        hintUsed?: boolean;
        tutorUsed?: boolean;
        practiceCompleted?: boolean;
      }[];
      events?: {
        problemId: string;
        eventType: string;
        responseTimeMs?: number;
        selectedOption?: number;
        wrongCount?: number;
        practiceProblemId?: string;
        timestamp: string;
      }[];
    };

  if (
    !subtopicId ||
    score == null ||
    !totalQuestions ||
    timeElapsedSeconds == null ||
    !Array.isArray(answers)
  ) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const session = await saveMcatQuizSession({
    userId: user.id,
    subtopicId,
    score,
    totalQuestions,
    timeElapsedSeconds,
    answers,
  });

  // Persist quiz question events (non-fatal)
  if (events && events.length > 0) {
    try {
      await insertQuizQuestionEvents(
        events.map((e) => ({
          sessionId: session.id,
          problemId: e.problemId,
          userId: user.id,
          eventType: e.eventType,
          responseTimeMs: e.responseTimeMs,
          selectedOption: e.selectedOption,
          wrongCount: e.wrongCount,
          practiceProblemId: e.practiceProblemId,
          timestamp: e.timestamp,
        }))
      );
    } catch (e) {
      console.error("Failed to save quiz question events:", e);
    }
  }

  // Update subsection skills for adaptive tracking
  try {
    // Look up subtopic's section category
    const sectionCategory = await getSubtopicSectionCategory(subtopicId);

    if (sectionCategory) {
      // Look up difficulty_level for each problem
      const problemIds = answers.map((a) => a.problemId);
      const difficultyMap = await getProblemDifficultyLevels(problemIds);

      // Get or initialize skill for this subtopic
      let skill = await getSubsectionSkill(user.id, subtopicId);
      if (!skill) {
        await initializeAllSkills(user.id);
        skill = await getSubsectionSkill(user.id, subtopicId);
      }

      if (skill) {
        let currentSkill = skill;
        let totalXpEarned = 0;

        for (const answer of answers) {
          const diffLevel = difficultyMap.get(answer.problemId) ?? 5;
          const mutations = updateSkillAfterAnswer(
            currentSkill,
            answer.isCorrect,
            diffLevel
          );
          totalXpEarned += mutations.xp - currentSkill.xp;
          currentSkill = { ...currentSkill, ...mutations };
        }

        await upsertSubsectionSkill(user.id, subtopicId, sectionCategory, {
          level: currentSkill.level,
          xp: currentSkill.xp,
          totalAttempts: currentSkill.totalAttempts,
          correctAttempts: currentSkill.correctAttempts,
          last10: currentSkill.last10,
          streakCorrect: currentSkill.streakCorrect,
          streakWrong: currentSkill.streakWrong,
          lastSeenAt: new Date().toISOString(),
        });

        // Update user's total XP — re-fetch to avoid stale read race condition
        if (totalXpEarned > 0) {
          const freshUser = await getUserByClerkId(clerkId);
          await updateUser(clerkId, {
            totalXp: (freshUser?.totalXp ?? 0) + totalXpEarned,
          });
        }
      }
    }
  } catch (e) {
    // Don't fail the whole submission if skill tracking errors
    console.error("Failed to update subsection skills:", e);
  }

  // Compute current streak and update bestStreak if higher
  const sessionHistory = await getRecentSessions(user.id, 30);

  const completedHistory = sessionHistory
    .filter((s) => s.status === "completed")
    .sort(
      (a, b) =>
        new Date(b.scheduledDate).getTime() -
        new Date(a.scheduledDate).getTime()
    );

  let currentStreak = 0;
  if (completedHistory.length > 0) {
    currentStreak = 1;
    for (let i = 1; i < completedHistory.length; i++) {
      const curr = new Date(completedHistory[i].scheduledDate);
      const prev = new Date(completedHistory[i - 1].scheduledDate);
      const diffDays =
        (prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays >= 1 && diffDays <= 7) {
        currentStreak++;
      } else if (diffDays > 7) {
        break;
      }
      // diffDays === 0 means same day — skip without breaking the streak
    }
  }

  if (currentStreak > (user.bestStreak ?? 0)) {
    await updateUser(clerkId, { bestStreak: currentStreak });
  }

  return NextResponse.json({ sessionId: session.id });
}
