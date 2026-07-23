import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId, updateUser } from "@/lib/db/queries/users";
import { getUserQuizAttempts, getQuizQuestions } from "@/lib/db/queries/quiz";
import { upsertOnboardingProgress } from "@/lib/db/queries/onboarding";
import { calculateSkillScore } from "@/lib/scoring";
import { NextResponse } from "next/server";

export async function POST() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const [attempts, quizQuestions] = await Promise.all([
    getUserQuizAttempts(user.id),
    getQuizQuestions(),
  ]);

  // Build a lookup map from the already-fetched questions — avoids N extra DB round-trips
  const questionMap = new Map(quizQuestions.map((q) => [q.id, q]));
  const attemptsWithDifficulty = attempts.map((a) => ({
    difficulty: questionMap.get(a.questionId)?.difficulty ?? "easy",
    isCorrect: a.isCorrect,
  }));

  const skillScore = calculateSkillScore(attemptsWithDifficulty);

  await updateUser(clerkId, { skillScore });
  await upsertOnboardingProgress(user.id, { currentStep: "schedule" });

  return NextResponse.json({
    skillScore,
    totalQuestions: quizQuestions.length,
    correctCount: attempts.filter((a) => a.isCorrect).length,
  });
}
