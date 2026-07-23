import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getQuestionById, recordQuizAttempt } from "@/lib/db/queries/quiz";
import { upsertOnboardingProgress, getOnboardingProgress } from "@/lib/db/queries/onboarding";
import { addToLearningQueue } from "@/lib/db/queries/learning-queue";
import { upsertUserPreferences } from "@/lib/db/queries/preferences";
import { getLessonByProblemId } from "@/lib/db/queries/lessons";
import { shuffleOptions, getShuffledCorrectOption } from "@/lib/quiz-shuffle";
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
    questionId,
    selectedOption,
    timeSpentSeconds,
    lessonPreference,
  } = body as {
    questionId: string;
    selectedOption: number;
    timeSpentSeconds?: number;
    lessonPreference?: "view_now" | "queue_for_later";
  };

  const question = await getQuestionById(questionId);
  if (!question) {
    return NextResponse.json(
      { error: "Question not found" },
      { status: 404 }
    );
  }

  // Preference-only update (no new attempt)
  if (selectedOption === -1) {
    if (lessonPreference) {
      await upsertUserPreferences(user.id, {
        lessonDelivery: lessonPreference,
      });
    }
    return NextResponse.json({ preferenceUpdated: true });
  }

  // Options are shuffled per user+question — map selectedOption back to original
  const shuffled = shuffleOptions(question.options, user.id, questionId);
  const selectedOriginalOption = question.options.indexOf(shuffled[selectedOption]);
  const isCorrect = selectedOriginalOption === question.correctOption;

  await recordQuizAttempt({
    userId: user.id,
    questionId,
    selectedOption: selectedOriginalOption, // store canonical index, not the shuffled one
    isCorrect,
    timeSpentSeconds,
  });

  // Compute next index server-side — never trust client's value
  const onboarding = await getOnboardingProgress(user.id);
  const serverNextIndex = (onboarding?.quizQuestionIndex ?? 0) + 1;
  await upsertOnboardingProgress(user.id, {
    quizQuestionIndex: serverNextIndex,
  });

  let lessonId: string | null = null;
  if (!isCorrect) {
    const lesson = await getLessonByProblemId(questionId);
    if (lesson) {
      lessonId = lesson.id;
      await addToLearningQueue({
        userId: user.id,
        lessonId: lesson.id,
        addedDuring: "onboarding",
      });
    }
  }

  if (lessonPreference) {
    await upsertUserPreferences(user.id, {
      lessonDelivery: lessonPreference,
    });
  }

  // Return correctOption as index in the shuffled array (for UI highlight)
  const shuffledCorrectOption = getShuffledCorrectOption(
    question.options,
    question.correctOption,
    user.id,
    questionId
  );

  return NextResponse.json({
    isCorrect,
    correctOption: shuffledCorrectOption,
    explanation: question.explanation,
    lessonId,
  });
}
