import { supabase } from "@/lib/supabase/client";
import { localDateString } from "@/lib/utils";
import type {
  DailyQuest,
  DailyQuestProblem,
  DailyQuestProblemWithDetails,
  QuestBucket,
} from "@/types/adaptive";

function mapQuest(row: Record<string, unknown>): DailyQuest {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    questDate: row.quest_date as string,
    status: row.status as DailyQuest["status"],
    score: row.score as number,
    totalQuestions: row.total_questions as number,
    correctCount: row.correct_count as number,
    xpEarned: row.xp_earned as number,
    timeElapsedSeconds: row.time_elapsed_seconds as number,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapQuestProblem(row: Record<string, unknown>): DailyQuestProblem {
  return {
    id: row.id as string,
    questId: row.quest_id as string,
    problemId: row.problem_id as string,
    subtopicId: row.subtopic_id as string,
    orderIndex: row.order_index as number,
    bucket: row.bucket as QuestBucket,
    difficultyLevel: row.difficulty_level as number,
    selectedOption: row.selected_option as number | null,
    isCorrect: row.is_correct as boolean | null,
    responseTimeMs: row.response_time_ms as number | null,
    answeredAt: row.answered_at as string | null,
  };
}

export async function getTodaysQuest(
  userId: string,
  timezone?: string | null
): Promise<{ quest: DailyQuest; problems: DailyQuestProblem[] } | null> {
  const today = localDateString(timezone);

  const { data: quest } = await (supabase as any)
    .from("daily_quests")
    .select("*")
    .eq("user_id", userId)
    .eq("quest_date", today)
    .limit(1)
    .single();

  if (!quest) return null;

  const { data: problems } = await (supabase as any)
    .from("daily_quest_problems")
    .select("*")
    .eq("quest_id", quest.id)
    .order("order_index", { ascending: true });

  return {
    quest: mapQuest(quest),
    problems: (problems ?? []).map(mapQuestProblem),
  };
}

export async function getTodaysQuestWithDetails(
  userId: string,
  timezone?: string | null
): Promise<{
  quest: DailyQuest;
  problems: DailyQuestProblemWithDetails[];
} | null> {
  const today = localDateString(timezone);

  const { data: quest } = await (supabase as any)
    .from("daily_quests")
    .select("*")
    .eq("user_id", userId)
    .eq("quest_date", today)
    .limit(1)
    .single();

  if (!quest) return null;

  const { data: problems } = await (supabase as any)
    .from("daily_quest_problems")
    .select(
      `*, problems!inner(question_text, options, correct_option, explanation, solution_steps, hint, detailed_hint, passages(passage_text)), subtopics!inner(name, topics!inner(name))`
    )
    .eq("quest_id", quest.id)
    .order("order_index", { ascending: true });

  const mapped: DailyQuestProblemWithDetails[] = (problems ?? []).map(
    (row: any) => {
      const problem = row.problems as Record<string, unknown>;
      const subtopic = row.subtopics as Record<string, unknown>;
      const topic = (subtopic?.topics ?? {}) as Record<string, unknown>;
      const passage = problem.passages as Record<string, unknown> | null;

      return {
        ...mapQuestProblem(row),
        questionText: problem.question_text as string,
        options: problem.options as { id: number; text: string }[],
        correctOption: problem.correct_option as number,
        explanation: problem.explanation as string,
        solutionSteps: (problem.solution_steps ?? []) as {
          step: number;
          instruction: string;
          math?: string;
        }[],
        hint: (problem.hint ?? "") as string,
        detailedHint: (problem.detailed_hint ?? "") as string,
        subtopicName: subtopic.name as string,
        topicName: topic.name as string,
        passageText: (passage?.passage_text as string) ?? null,
      };
    }
  );

  return { quest: mapQuest(quest), problems: mapped };
}

export async function createDailyQuest(
  userId: string,
  problems: {
    problemId: string;
    subtopicId: string;
    orderIndex: number;
    bucket: QuestBucket;
    difficultyLevel: number;
  }[],
  timezone?: string | null
): Promise<{ quest: DailyQuest; problems: DailyQuestProblem[] }> {
  const today = localDateString(timezone);

  const { data: quest, error: questError } = await (supabase as any)
    .from("daily_quests")
    .insert({
      user_id: userId,
      quest_date: today,
      total_questions: problems.length,
    })
    .select()
    .single();

  if (questError || !quest) {
    throw new Error(questError?.message ?? "Failed to create daily quest");
  }

  const problemRows = problems.map((p) => ({
    quest_id: quest.id,
    problem_id: p.problemId,
    subtopic_id: p.subtopicId,
    order_index: p.orderIndex,
    bucket: p.bucket,
    difficulty_level: p.difficultyLevel,
  }));

  const { data: insertedProblems, error: problemsError } = await (supabase as any)
    .from("daily_quest_problems")
    .insert(problemRows)
    .select();

  if (problemsError) throw new Error(problemsError.message);

  return {
    quest: mapQuest(quest),
    problems: (insertedProblems ?? []).map(mapQuestProblem),
  };
}

export async function getQuestOwnerId(questId: string): Promise<string | null> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("user_id")
    .eq("id", questId)
    .maybeSingle();

  return data?.user_id ?? null;
}

export async function getQuestProblemCorrectOption(
  questProblemId: string,
  questId: string
): Promise<number | null> {
  const { data } = await (supabase as any)
    .from("daily_quest_problems")
    .select("id, problems!inner(correct_option)")
    .eq("id", questProblemId)
    .eq("quest_id", questId)
    .maybeSingle();

  if (!data) return null;
  return (data.problems as { correct_option: number }).correct_option;
}

export async function answerDailyQuestProblem(
  questProblemId: string,
  selectedOption: number,
  isCorrect: boolean,
  responseTimeMs: number,
  wrongAttemptCount?: number
): Promise<DailyQuestProblem> {
  const updatePayload: Record<string, unknown> = {
    selected_option: selectedOption,
    is_correct: isCorrect,
    response_time_ms: responseTimeMs,
    answered_at: new Date().toISOString(),
  };

  // Use the count supplied by the caller (tracked client-side) to avoid a
  // read-then-write race that could produce incorrect counts under concurrency.
  if (!isCorrect && wrongAttemptCount != null) {
    updatePayload.wrong_attempt_count = wrongAttemptCount;
  }

  const { data, error } = await (supabase as any)
    .from("daily_quest_problems")
    .update(updatePayload)
    .eq("id", questProblemId)
    .select()
    .single();

  if (error || !data) throw new Error(error?.message ?? "Failed to record answer");
  return mapQuestProblem(data);
}

export async function completeDailyQuest(
  questId: string,
  stats: {
    score: number;
    correctCount: number;
    xpEarned: number;
    timeElapsedSeconds: number;
  }
): Promise<DailyQuest> {
  const { data, error } = await (supabase as any)
    .from("daily_quests")
    .update({
      status: "completed",
      score: stats.score,
      correct_count: stats.correctCount,
      xp_earned: stats.xpEarned,
      time_elapsed_seconds: stats.timeElapsedSeconds,
      updated_at: new Date().toISOString(),
    })
    .eq("id", questId)
    .select()
    .single();

  if (error || !data) throw new Error(error?.message ?? "Failed to complete quest");
  return mapQuest(data);
}

export async function updateQuestStatus(
  questId: string,
  status: "in_progress" | "completed"
): Promise<void> {
  const { error } = await (supabase as any)
    .from("daily_quests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", questId);

  if (error) throw new Error(error.message);
}

export async function getQuestAnsweredProblems(
  questId: string
): Promise<{ isCorrect: boolean; difficultyLevel: number }[]> {
  const { data } = await (supabase as any)
    .from("daily_quest_problems")
    .select("is_correct, difficulty_level")
    .eq("quest_id", questId)
    .not("is_correct", "is", null) as {
    data: { is_correct: boolean; difficulty_level: number }[] | null;
  };

  return (data ?? []).map((p) => ({
    isCorrect: p.is_correct,
    difficultyLevel: p.difficulty_level,
  }));
}

export async function getUserAnsweredProblemsBySubject(
  userId: string
): Promise<{ isCorrect: boolean; subject: string }[]> {
  const { data } = await (supabase as any)
    .from("daily_quest_problems")
    .select(
      "is_correct, subtopics!inner(topics!inner(subject)), daily_quests!inner(user_id)"
    )
    .eq("daily_quests.user_id", userId)
    .not("is_correct", "is", null) as { data: any[] | null };

  return (data ?? []).map((p) => ({
    isCorrect: p.is_correct as boolean,
    subject: (p.subtopics as { topics: { subject: string } })?.topics?.subject ?? "",
  }));
}

export async function getCompletedQuestDates(
  userId: string,
  limit: number = 35
): Promise<string[]> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("quest_date")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("quest_date", { ascending: false })
    .limit(limit);

  return (data ?? []).map((q: { quest_date: string }) => q.quest_date);
}

export async function getQuestHistory(
  userId: string,
  limit: number = 10
): Promise<DailyQuest[]> {
  const { data } = await (supabase as any)
    .from("daily_quests")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("quest_date", { ascending: false })
    .limit(limit);

  return (data ?? []).map(mapQuest);
}
