import { supabase } from "@/lib/supabase/client";

export interface ScoreEntry {
  id: string;
  userId: string;
  questDate: string;
  cpScore: number | null;
  carsScore: number | null;
  bbScore: number | null;
  psScore: number | null;
  composite: number;
  correctCount: number;
  totalQuestions: number;
  createdAt: Date;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapScore(row: any): ScoreEntry {
  return {
    id: row.id,
    userId: row.user_id,
    questDate: row.quest_date,
    cpScore: row.cp_score,
    carsScore: row.cars_score,
    bbScore: row.bb_score,
    psScore: row.ps_score,
    composite: row.composite,
    correctCount: row.correct_count,
    totalQuestions: row.total_questions,
    createdAt: new Date(row.created_at),
  };
}

export async function saveScoreHistory(data: {
  userId: string;
  questDate: string;
  cpScore?: number;
  carsScore?: number;
  bbScore?: number;
  psScore?: number;
  composite: number;
  correctCount: number;
  totalQuestions: number;
}) {
  const { data: row } = await supabase
    .from("score_history" as any)
    .upsert(
      {
        user_id: data.userId,
        quest_date: data.questDate,
        cp_score: data.cpScore ?? null,
        cars_score: data.carsScore ?? null,
        bb_score: data.bbScore ?? null,
        ps_score: data.psScore ?? null,
        composite: data.composite,
        correct_count: data.correctCount,
        total_questions: data.totalQuestions,
      },
      { onConflict: "user_id,quest_date" }
    )
    .select()
    .single();

  return row ? mapScore(row) : null;
}

export async function getScoreHistory(
  userId: string,
  limit: number = 30
): Promise<ScoreEntry[]> {
  const { data } = await supabase
    .from("score_history" as any)
    .select("*")
    .eq("user_id", userId)
    .order("quest_date", { ascending: false })
    .limit(limit);

  return (data ?? []).map(mapScore);
}

export async function getLatestScore(userId: string): Promise<ScoreEntry | null> {
  const { data } = await supabase
    .from("score_history" as any)
    .select("*")
    .eq("user_id", userId)
    .order("quest_date", { ascending: false })
    .limit(1)
    .single();

  return data ? mapScore(data) : null;
}
