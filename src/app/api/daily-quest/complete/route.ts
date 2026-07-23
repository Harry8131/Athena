import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId, updateUser } from "@/lib/db/queries/users";
import {
  completeDailyQuest,
  getQuestAnsweredProblems,
  getUserAnsweredProblemsBySubject,
  getCompletedQuestDates,
} from "@/lib/db/queries/daily-quest";
import { localDateString } from "@/lib/utils";
import { markSessionCompleted } from "@/lib/db/queries/sessions";
import { saveScoreHistory } from "@/lib/db/queries/score-history";
import { calcSectionScore, calcComposite, subjectToSection } from "@/lib/mcat-scoring";
import { generateQuestForDate } from "@/lib/adaptive/generate-quest";
import { sendEmail } from "@/lib/email/send";
import { streakMilestoneEmailHtml } from "@/lib/email/templates";
import { getTier } from "@/lib/ranks";
import { NextResponse } from "next/server";

const STREAK_MILESTONES = new Set([3, 7, 14, 30]);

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
  const { questId, timeElapsedSeconds } = body as {
    questId: string;
    timeElapsedSeconds: number;
  };

  if (!questId || timeElapsedSeconds == null) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // Aggregate results from quest problems
  const answered = await getQuestAnsweredProblems(questId);
  const correctCount = answered.filter((p) => p.isCorrect).length;
  const score = correctCount;

  // Sum XP from answered problems (already applied per-answer, but record total)
  let xpTotal = 0;
  for (const p of answered) {
    if (p.isCorrect) {
      const dl = p.difficultyLevel;
      if (dl >= 9) xpTotal += 40;
      else if (dl >= 7) xpTotal += 20;
      else if (dl >= 4) xpTotal += 10;
      else xpTotal += 5;
    }
  }

  const quest = await completeDailyQuest(questId, {
    score,
    correctCount,
    xpEarned: xpTotal,
    timeElapsedSeconds,
  });

  // Recompute MCAT section scores from daily quest answers
  const dqProblems = await getUserAnsweredProblemsBySubject(user.id);

  const sectionTotals: Record<string, { correct: number; total: number }> = {
    cp: { correct: 0, total: 0 },
    cars: { correct: 0, total: 0 },
    bb: { correct: 0, total: 0 },
    ps: { correct: 0, total: 0 },
  };

  for (const p of dqProblems) {
    const section = subjectToSection(p.subject);
    sectionTotals[section].total++;
    if (p.isCorrect) sectionTotals[section].correct++;
  }

  const cpScore = calcSectionScore(sectionTotals.cp.correct, sectionTotals.cp.total);
  const carsScore = calcSectionScore(sectionTotals.cars.correct, sectionTotals.cars.total);
  const bbScore = calcSectionScore(sectionTotals.bb.correct, sectionTotals.bb.total);
  const psScore = calcSectionScore(sectionTotals.ps.correct, sectionTotals.ps.total);
  const composite = calcComposite({ cp: cpScore, cars: carsScore, bb: bbScore, ps: psScore });

  const updates: Record<string, number> = {
    currentComposite: composite,
    currentCp: cpScore,
    currentCars: carsScore,
    currentBb: bbScore,
    currentPs: psScore,
  };

  // Set start_composite on first quest ever
  if (user.startComposite == null) {
    updates.startComposite = composite;
  }

  await updateUser(clerkId, updates);

  // Save score history entry for today (user's local timezone)
  const today = localDateString(user.timezone);
  saveScoreHistory({
    userId: user.id,
    questDate: today,
    cpScore,
    carsScore,
    bbScore,
    psScore,
    composite,
    correctCount,
    totalQuestions: quest.totalQuestions,
  }).catch(() => {});

  // Mark today's scheduled session as completed (non-blocking)
  markSessionCompleted(user.id, today).catch(() => {});

  // Update best_streak + streak milestone email (non-blocking)
  ;(async () => {
    try {
      const dates = await getCompletedQuestDates(user.id, 35);

      let streak = 0;
      if (dates.length > 0) {
        streak = 1;
        for (let i = 1; i < dates.length; i++) {
          const curr = new Date(dates[i]);
          const prev = new Date(dates[i - 1]);
          const diff = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
          if (diff === 1) streak++;
          else break;
        }
      }

      // Save best_streak to DB if current streak is higher
      if (streak > (user.bestStreak ?? 0)) {
        await updateUser(clerkId, { bestStreak: streak });
      }

      // Send streak milestone email
      if (STREAK_MILESTONES.has(streak) && user.email) {
        const tier = getTier(user.totalXp ?? 0);
        const { subject, html } = streakMilestoneEmailHtml({
          displayName: user.displayName ?? "Scholar",
          streak,
          tier: `${tier.emoji} ${tier.name}`,
        });
        await sendEmail({ to: user.email, subject, html });
      }
    } catch {
      // non-blocking — never fail the quest completion
    }
  })();

  // Pre-generate tomorrow's quest (non-blocking)
  try {
    const tz = user.timezone ?? "UTC";
    const todayInTz = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
    const nextDay = new Date(todayInTz + "T12:00:00");
    nextDay.setDate(nextDay.getDate() + 1);
    const tomorrowDate = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(nextDay);
    await generateQuestForDate(user.id, tomorrowDate, composite);
  } catch (e) {
    // Don't fail the completion if pre-generation fails
    console.error("Failed to pre-generate tomorrow's quest:", e);
  }

  return NextResponse.json({
    quest,
    scores: { cp: cpScore, cars: carsScore, bb: bbScore, ps: psScore, composite },
  });
}
