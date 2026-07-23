import { supabase } from "@/lib/supabase/client";

// ---- Users ----

export async function searchUsers(params: {
  search: string;
  sortBy: string;
  ascending: boolean;
  page: number;
  pageSize: number;
}) {
  let query = (supabase as any)
    .from("users")
    .select(
      "id, display_name, email, current_composite, total_xp, best_streak, created_at, timezone",
      { count: "exact" }
    )
    .order(params.sortBy, { ascending: params.ascending })
    .range((params.page - 1) * params.pageSize, params.page * params.pageSize - 1);

  if (params.search) {
    query = query.or(`display_name.ilike.%${params.search}%,email.ilike.%${params.search}%`);
  }

  const { data, count } = await query;
  return { data: data ?? [], count: count ?? 0 };
}

export async function getUserIdsActiveOnDate(date: string): Promise<Set<string>> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("user_id")
    .eq("quest_date", date)
    .eq("status", "completed");

  return new Set((data ?? []).map((q: { user_id: string }) => q.user_id));
}

export async function getLastQuestDateByUser(userIds: string[]): Promise<Record<string, string>> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("user_id, quest_date")
    .in("user_id", userIds)
    .eq("status", "completed")
    .order("quest_date", { ascending: false });

  const map: Record<string, string> = {};
  for (const q of data ?? []) {
    if (!map[q.user_id]) map[q.user_id] = q.quest_date;
  }
  return map;
}

export async function getQuestionsAnsweredByUser(userIds: string[]): Promise<Record<string, number>> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("user_id, total_questions")
    .in("user_id", userIds)
    .eq("status", "completed");

  const map: Record<string, number> = {};
  for (const q of data ?? []) {
    map[q.user_id] = (map[q.user_id] ?? 0) + (q.total_questions ?? 0);
  }
  return map;
}

export async function getAdminUserDetail(userId: string) {
  const [userRes, questsRes, mcatRes] = await Promise.all([
    (supabase as any).from("users").select("*").eq("id", userId).maybeSingle(),
    (supabase as any)
      .from("daily_quests")
      .select("*")
      .eq("user_id", userId)
      .order("quest_date", { ascending: false })
      .limit(30),
    (supabase as any)
      .from("mcat_attempts")
      .select(
        "id,status,total_score,cp_score,cars_score,bb_score,ps_score,cp_correct,cars_correct,bb_correct,ps_correct,total_time_seconds,completed_at,created_at"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return {
    user: userRes.data,
    quests: questsRes.data ?? [],
    mcatAttempts: mcatRes.data ?? [],
  };
}

export async function updateAdminUser(userId: string, updates: Record<string, unknown>) {
  const { data, error } = await (supabase as any)
    .from("users")
    .update(updates)
    .eq("id", userId)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function deleteAdminUser(userId: string) {
  const { error } = await (supabase as any).from("users").delete().eq("id", userId);
  if (error) throw new Error(error.message);
}

// ---- Stats ----

export async function getUserCount(): Promise<number> {
  const { count } = await (supabase as any).from("users").select("id", { count: "exact" });
  return count ?? 0;
}

export async function getCompletedQuestCountOnDate(date: string): Promise<number> {
  const { count } = await (supabase as any)
    .from("daily_quests")
    .select("id", { count: "exact" })
    .eq("quest_date", date)
    .eq("status", "completed");
  return count ?? 0;
}

export async function getAllCompletedQuestStats(): Promise<
  { correct_count: number; total_questions: number }[]
> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("correct_count, total_questions")
    .eq("status", "completed");
  return data ?? [];
}

export async function getMcatProblemCount(): Promise<number> {
  const { count } = await (supabase as any)
    .from("problems")
    .select("id", { count: "exact" })
    .eq("source", "mcat");
  return count ?? 0;
}

export async function getNewUserCountSince(date: string): Promise<number> {
  const { count } = await (supabase as any)
    .from("users")
    .select("id", { count: "exact" })
    .gte("created_at", date);
  return count ?? 0;
}

export async function getAllUserXp(): Promise<{ total_xp: number | null }[]> {
  const { data } = await (supabase as any).from("users").select("total_xp");
  return data ?? [];
}

// ---- Analytics ----

export async function getDailyQuestsSince(dateStr: string) {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("quest_date, status, correct_count, total_questions")
    .gte("quest_date", dateStr)
    .order("quest_date", { ascending: true });
  return data ?? [];
}

export async function getQuizAnswersSince(isoDate: string) {
  const { data } = await (supabase as any)
    .from("quiz_answers")
    .select("is_correct, subtopic_id, created_at")
    .gte("created_at", isoDate);
  return data ?? [];
}

export async function getAllSubtopicsWithTopicNames() {
  const { data } = await (supabase as any)
    .from("subtopics")
    .select("id, name, topic_id, topics(name, slug)")
    .order("name");
  return data ?? [];
}

// ---- Topics ----

export async function getAllTopicsWithSubtopics() {
  const { data, error } = await (supabase as any)
    .from("topics")
    .select(
      "id, name, slug, subject, icon, order_index, color_scheme, overview, learning_objectives, subtopics(id, name, slug, order_index, difficulty, estimated_minutes, description)"
    )
    .order("subject")
    .order("order_index");

  return { data: data ?? [], error };
}

export async function createTopic(insert: Record<string, unknown>) {
  const { data, error } = await (supabase as any).from("topics").insert(insert).select().maybeSingle();
  return { data, error };
}

export async function createPlaceholderSubtopics(
  rows: Record<string, unknown>[]
) {
  if (rows.length === 0) return;
  await (supabase as any).from("subtopics").insert(rows);
}

export async function updateTopic(topicId: string, updates: Record<string, unknown>) {
  const { data, error } = await (supabase as any)
    .from("topics")
    .update(updates)
    .eq("id", topicId)
    .select()
    .maybeSingle();
  return { data, error };
}

export async function deleteTopic(topicId: string) {
  const { error } = await (supabase as any).from("topics").delete().eq("id", topicId);
  return { error };
}

export async function getTopicWithSubject(topicId: string) {
  const { data } = await (supabase as any)
    .from("topics")
    .select("subject")
    .eq("id", topicId)
    .maybeSingle();
  return data ?? null;
}

export async function getSubtopicsForTopic(
  topicId: string
): Promise<{ id: string; name: string; slug: string; description: string }[]> {
  const { data } = await (supabase as any)
    .from("subtopics")
    .select("id,name,slug,description")
    .eq("topic_id", topicId)
    .order("order_index");
  return data ?? [];
}

export async function getMcatProblemCountForSubtopic(subtopicId: string): Promise<number> {
  const { count } = await (supabase as any)
    .from("problems")
    .select("id", { count: "exact", head: true })
    .eq("source", "mcat")
    .eq("subtopic_id", subtopicId);
  return count ?? 0;
}

export async function getTopicForGenerate(topicId: string) {
  const { data } = await (supabase as any)
    .from("topics")
    .select("id,name,subject,icon,order_index,color_scheme")
    .eq("id", topicId)
    .maybeSingle();
  return data ?? null;
}

export async function getSubtopicNamesForTopic(topicId: string): Promise<string[]> {
  const { data } = await (supabase as any)
    .from("subtopics")
    .select("name")
    .eq("topic_id", topicId)
    .order("order_index");
  return (data ?? []).map((s: { name: string }) => s.name);
}

// ---- Subtopics ----

export async function createSubtopic(insert: Record<string, unknown>) {
  const { data, error } = await (supabase as any)
    .from("subtopics")
    .insert(insert)
    .select()
    .maybeSingle();
  return { data, error };
}

export async function getAllSubtopicsWithTopic() {
  const { data } = await (supabase as any)
    .from("subtopics")
    .select("id, name, topics(id, name)")
    .order("name");
  return data ?? [];
}

export async function updateSubtopic(subtopicId: string, updates: Record<string, unknown>) {
  const { data, error } = await (supabase as any)
    .from("subtopics")
    .update(updates)
    .eq("id", subtopicId)
    .select()
    .maybeSingle();
  return { data, error };
}

export async function deleteSubtopic(subtopicId: string) {
  const { error } = await (supabase as any).from("subtopics").delete().eq("id", subtopicId);
  return { error };
}

// ---- Questions ----

export async function searchQuestions(params: {
  search: string;
  subtopicId: string;
  difficulty: string;
  page: number;
  pageSize: number;
}) {
  let query = (supabase as any)
    .from("problems")
    .select(
      `
      id, question_text, difficulty_level, correct_option, created_at,
      subtopic_id,
      subtopics!inner(name, topics!inner(name))
    `,
      { count: "exact" }
    )
    .eq("source", "mcat")
    .order("created_at", { ascending: false })
    .range((params.page - 1) * params.pageSize, params.page * params.pageSize - 1);

  if (params.search) query = query.ilike("question_text", `%${params.search}%`);
  if (params.subtopicId) query = query.eq("subtopic_id", params.subtopicId);
  if (params.difficulty) query = query.eq("difficulty_level", parseInt(params.difficulty));

  const { data, count } = await query;
  return { data: data ?? [], count: count ?? 0 };
}

export async function getMaxProblemOrderIndex(): Promise<number> {
  const { data } = await (supabase as any)
    .from("problems")
    .select("order_index")
    .order("order_index", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.order_index as number) ?? 0;
}

export async function createQuestion(insert: Record<string, unknown>) {
  const { data, error } = await (supabase as any).from("problems").insert(insert).select().single();
  return { data, error };
}

export async function getQuestionById(questionId: string) {
  const { data } = await (supabase as any).from("problems").select("*").eq("id", questionId).maybeSingle();
  return data ?? null;
}

export async function updateQuestion(questionId: string, updates: Record<string, unknown>) {
  const { data, error } = await (supabase as any)
    .from("problems")
    .update(updates)
    .eq("id", questionId)
    .select()
    .single();
  return { data, error };
}

export async function deleteQuestion(questionId: string) {
  const { error } = await (supabase as any).from("problems").delete().eq("id", questionId);
  if (error) throw new Error(error.message);
}
