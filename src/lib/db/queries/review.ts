import { supabase } from "@/lib/supabase/client";

export async function getCompletedQuestsSince(userId: string, cutoffDate: string) {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("id, quest_date")
    .eq("user_id", userId)
    .eq("status", "completed")
    .gte("quest_date", cutoffDate)
    .order("quest_date", { ascending: false });

  return (data ?? []) as { id: string; quest_date: string }[];
}

export async function getWrongQuestProblems(questIds: string[], limit: number = 50) {
  const { data } = await (supabase as any)
    .from("daily_quest_problems")
    .select(
      `
      id, quest_id, subtopic_id, difficulty_level, selected_option, wrong_attempt_count,
      problems!inner(question_text, options, correct_option, explanation, passages(passage_text)),
      subtopics!inner(name, slug, topics!inner(name, slug))
    `
    )
    .in("quest_id", questIds)
    .gt("wrong_attempt_count", 0)
    // A retried question that was eventually answered correctly still keeps
    // its wrong_attempt_count (by design, for skill tracking) but its
    // selected_option gets overwritten to the correct one — so without this
    // check it would show up here indistinguishable from a fully-correct
    // question. Only still-wrong problems belong in this review.
    .eq("is_correct", false)
    .order("wrong_attempt_count", { ascending: false })
    .limit(limit);

  return (data ?? []) as any[];
}

export async function getUserSkillsWithAttempts(userId: string) {
  const { data } = await (supabase as any)
    .from("subsection_skills")
    .select("subtopic_id, level, total_attempts, correct_attempts")
    .eq("user_id", userId)
    .gt("total_attempts", 0);

  return (data ?? []) as {
    subtopic_id: string;
    level: number;
    total_attempts: number;
    correct_attempts: number;
  }[];
}

export async function getAllSubtopicsWithTopicId() {
  const { data } = await (supabase as any).from("subtopics").select("id, topic_id, name");
  return (data ?? []) as { id: string; topic_id: string; name: string }[];
}

export async function getAllTopicsOrdered() {
  const { data } = await (supabase as any)
    .from("topics")
    .select("id, name, slug, subject, order_index")
    .order("order_index", { ascending: true });

  return (data ?? []) as { id: string; name: string; slug: string; subject: string | null }[];
}
