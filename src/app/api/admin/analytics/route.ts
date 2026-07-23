import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getDailyQuestsSince, getQuizAnswersSince, getAllSubtopicsWithTopicNames } from "@/lib/db/queries/admin";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

  const [quests, answers, subtopics] = await Promise.all([
    getDailyQuestsSince(thirtyDaysAgoStr),
    getQuizAnswersSince(thirtyDaysAgo.toISOString()),
    getAllSubtopicsWithTopicNames(),
  ]);

  // Daily active users (by quest date)
  const byDate: Record<string, { completed: number; total: number }> = {};
  for (const q of quests) {
    if (!byDate[q.quest_date]) byDate[q.quest_date] = { completed: 0, total: 0 };
    byDate[q.quest_date].total++;
    if (q.status === "completed") byDate[q.quest_date].completed++;
  }
  const dailyActivity = Object.entries(byDate).map(([date, v]) => ({
    date,
    active: v.total,
    completed: v.completed,
    completionRate: v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0,
  }));

  // Weak topics — subtopics with lowest accuracy (min 3 attempts)
  const subtopicStats: Record<string, { correct: number; total: number; name: string; topic: string }> = {};
  for (const a of answers) {
    if (!a.subtopic_id) continue;
    if (!subtopicStats[a.subtopic_id]) {
      const st = subtopics.find((s: any) => s.id === a.subtopic_id);
      subtopicStats[a.subtopic_id] = {
        correct: 0, total: 0,
        name: st?.name ?? "Unknown",
        topic: (st?.topics as any)?.name ?? "Unknown",
      };
    }
    subtopicStats[a.subtopic_id].total++;
    if (a.is_correct) subtopicStats[a.subtopic_id].correct++;
  }
  const weakTopics = Object.values(subtopicStats)
    .filter((s) => s.total >= 3)
    .map((s) => ({ ...s, accuracy: Math.round((s.correct / s.total) * 100) }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 10);

  // Overall accuracy from daily_quests (reliable even without quiz_answers)
  const completedQuests = quests.filter((q: any) => q.status === "completed" && (q.total_questions ?? 0) > 0);
  const totalCorrect = completedQuests.reduce((s: number, q: any) => s + (q.correct_count ?? 0), 0);
  const totalAnswered = completedQuests.reduce((s: number, q: any) => s + (q.total_questions ?? 0), 0);
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  return NextResponse.json({ dailyActivity, weakTopics, overallAccuracy, totalAnswers: totalAnswered });
}
