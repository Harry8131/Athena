import { supabase } from "@/lib/supabase/client";

export async function getTopicBySlug(topicSlug: string) {
  const { data } = await supabase
    .from("topics")
    .select("id, slug, name, subject")
    .eq("slug", topicSlug)
    .limit(1)
    .maybeSingle();

  return data ?? null;
}

export async function getSubtopicBySlug(topicId: string, subtopicSlug: string) {
  const { data } = await supabase
    .from("subtopics")
    .select("*")
    .eq("topic_id", topicId)
    .eq("slug", subtopicSlug)
    .limit(1)
    .maybeSingle();

  return data ?? null;
}

export async function getMcatProblemsForSubtopic(subtopicId: string) {
  const { data } = await (supabase as any)
    .from("problems")
    .select(
      "id, order_index, difficulty, difficulty_level, question_text, options, correct_option, explanation, solution_steps, hint, detailed_hint, time_recommendation_seconds"
    )
    .eq("source", "mcat")
    .eq("subtopic_id", subtopicId)
    .order("order_index", { ascending: true }) as { data: any[] | null };

  return data ?? [];
}
