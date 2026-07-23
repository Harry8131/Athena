import { supabase } from "@/lib/supabase/client";

function mapProgress(row: {
  id: string;
  user_id: string;
  current_step: string;
  quiz_question_index: number;
  lesson_preference: string | null;
  created_at: string;
  updated_at: string;
}) {
  return {
    id: row.id,
    userId: row.user_id,
    currentStep: row.current_step as "plan" | "quiz" | "schedule" | "completed",
    quizQuestionIndex: row.quiz_question_index,
    lessonPreference: row.lesson_preference as "view_now" | "queue_for_later" | null,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export async function getOnboardingProgress(userId: string) {
  const { data } = await supabase
    .from("onboarding_progress")
    .select("*")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  return data ? mapProgress(data) : null;
}

export async function upsertOnboardingProgress(
  userId: string,
  data: Partial<{
    currentStep: "plan" | "quiz" | "schedule" | "completed";
    quizQuestionIndex: number;
    lessonPreference: "view_now" | "queue_for_later";
  }>
) {
  // Merge onto the existing row so a caller updating one field (e.g. just
  // `quizQuestionIndex` on each quiz answer) doesn't silently reset the
  // others back to their defaults — this used to wipe `currentStep` back to
  // "plan" on every quiz answer, and `quizQuestionIndex` back to 0 on every
  // skip/complete call.
  const existing = await getOnboardingProgress(userId);
  const { data: row } = await supabase
    .from("onboarding_progress")
    .upsert(
      {
        user_id: userId,
        current_step: data.currentStep ?? existing?.currentStep ?? "plan",
        quiz_question_index: data.quizQuestionIndex ?? existing?.quizQuestionIndex ?? 0,
        lesson_preference: data.lessonPreference ?? existing?.lessonPreference ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select()
    .single();

  return row ? mapProgress(row) : null;
}
