import { supabase } from "@/lib/supabase/client";

export async function getRecentCompletedAttempts(userId: string, limit: number = 5) {
  const { data } = await (supabase as any)
    .from("mcat_attempts")
    .select("id, completed_at, total_score, cp_score, cars_score, bb_score, ps_score")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}

export async function getInProgressAttempt(userId: string) {
  const { data } = await (supabase as any)
    .from("mcat_attempts")
    .select("id, current_section, current_question, started_at")
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .maybeSingle();

  return data ?? null;
}

export async function getLastCompletedAttemptDate(userId: string) {
  const { data } = await (supabase as any)
    .from("mcat_attempts")
    .select("completed_at")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data ?? null;
}

export async function abandonInProgressAttempts(userId: string) {
  await (supabase as any)
    .from("mcat_attempts")
    .update({ status: "abandoned" })
    .eq("user_id", userId)
    .eq("status", "in_progress");
}

export async function createMcatAttempt(userId: string) {
  const { data } = await (supabase as any)
    .from("mcat_attempts")
    .insert({ user_id: userId })
    .select()
    .single();

  return data;
}

export async function getTopicIdsBySlugs(slugs: string[]): Promise<string[]> {
  const { data } = await (supabase as any).from("topics").select("id").in("slug", slugs);
  return (data ?? []).map((t: { id: string }) => t.id);
}

export async function getSubtopicIdsByTopicIds(topicIds: string[]): Promise<string[]> {
  const { data } = await (supabase as any).from("subtopics").select("id").in("topic_id", topicIds);
  return (data ?? []).map((s: { id: string }) => s.id);
}

export async function getMcatProblemIdsForSubtopics(
  subtopicIds: string[],
  limit: number
): Promise<string[]> {
  const { data } = await (supabase as any)
    .from("problems")
    .select("id")
    .eq("source", "mcat")
    .in("subtopic_id", subtopicIds)
    .limit(limit);

  return (data ?? []).map((p: { id: string }) => p.id);
}

export async function insertMcatAnswers(
  rows: { attempt_id: string; problem_id: string; section: string; order_index: number }[]
) {
  await (supabase as any).from("mcat_answers").insert(rows);
}

export async function getAttemptForUser(attemptId: string, userId: string) {
  const { data } = await (supabase as any)
    .from("mcat_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();

  return data ?? null;
}

export async function getAttemptOwnership(attemptId: string, userId: string) {
  const { data } = await (supabase as any)
    .from("mcat_attempts")
    .select("id")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();

  return data ?? null;
}

export async function getAttemptAnswersWithProblems(attemptId: string) {
  const { data } = await (supabase as any)
    .from("mcat_answers")
    .select(
      `
      id, section, order_index, selected_option, is_correct,
      problems!inner(id, question_text, options, correct_option, explanation, hint, difficulty_level)
    `
    )
    .eq("attempt_id", attemptId)
    .order("section")
    .order("order_index");

  return data ?? [];
}

export async function getAnswerBySectionOrder(
  attemptId: string,
  section: string,
  orderIndex: number
) {
  const { data } = await (supabase as any)
    .from("mcat_answers")
    .select("id, problems!inner(correct_option)")
    .eq("attempt_id", attemptId)
    .eq("section", section)
    .eq("order_index", orderIndex)
    .maybeSingle();

  return data ?? null;
}

export async function updateAnswer(
  answerId: string,
  updates: { selectedOption: number; isCorrect: boolean; responseTimeMs: number | null }
) {
  await (supabase as any)
    .from("mcat_answers")
    .update({
      selected_option: updates.selectedOption,
      is_correct: updates.isCorrect,
      response_time_ms: updates.responseTimeMs,
      answered_at: new Date().toISOString(),
    })
    .eq("id", answerId);
}

export async function updateAttemptPosition(
  attemptId: string,
  section: string,
  currentQuestion: number
) {
  await (supabase as any)
    .from("mcat_attempts")
    .update({ current_section: section, current_question: currentQuestion })
    .eq("id", attemptId);
}

export async function getAttemptAnswersForScoring(attemptId: string) {
  const { data } = await (supabase as any)
    .from("mcat_answers")
    .select("section, is_correct")
    .eq("attempt_id", attemptId);

  return data ?? [];
}

export async function completeAttempt(
  attemptId: string,
  scores: {
    cpScore: number;
    carsScore: number;
    bbScore: number;
    psScore: number;
    totalScore: number;
    cpCorrect: number;
    carsCorrect: number;
    bbCorrect: number;
    psCorrect: number;
    totalTimeSeconds: number;
  }
) {
  await (supabase as any)
    .from("mcat_attempts")
    .update({
      status: "completed",
      current_section: "done",
      cp_score: scores.cpScore,
      cars_score: scores.carsScore,
      bb_score: scores.bbScore,
      ps_score: scores.psScore,
      total_score: scores.totalScore,
      cp_correct: scores.cpCorrect,
      cars_correct: scores.carsCorrect,
      bb_correct: scores.bbCorrect,
      ps_correct: scores.psCorrect,
      total_time_seconds: scores.totalTimeSeconds,
      completed_at: new Date().toISOString(),
    })
    .eq("id", attemptId);
}

export async function updateUserCompositeIfBest(userId: string, totalScore: number) {
  await (supabase as any)
    .from("users")
    .update({ current_composite: totalScore })
    .eq("id", userId)
    .or(`current_composite.is.null,current_composite.lt.${totalScore}`);
}
