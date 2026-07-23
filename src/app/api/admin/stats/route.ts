import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getUserCount,
  getCompletedQuestCountOnDate,
  getAllCompletedQuestStats,
  getMcatProblemCount,
  getNewUserCountSince,
  getAllUserXp,
} from "@/lib/db/queries/admin";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const today = new Date().toISOString().split("T")[0];
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = weekAgo.toISOString().split("T")[0];

  const [totalUsers, activeToday, allQuests, totalProblems, newUsersThisWeek, xpRows] = await Promise.all([
    getUserCount(),
    getCompletedQuestCountOnDate(today),
    getAllCompletedQuestStats(),
    getMcatProblemCount(),
    getNewUserCountSince(weekAgoStr),
    getAllUserXp(),
  ]);

  const totalCorrect = allQuests.reduce((s: number, q: any) => s + (q.correct_count ?? 0), 0);
  const totalQuestQs = allQuests.reduce((s: number, q: any) => s + (q.total_questions ?? 0), 0);
  const avgAccuracy = totalQuestQs > 0 ? Math.round((totalCorrect / totalQuestQs) * 100) : 0;
  const totalXp = xpRows.reduce((s: number, u: any) => s + (u.total_xp ?? 0), 0);

  return NextResponse.json({
    totalUsers,
    activeToday,
    totalQuests: allQuests.length,
    totalProblems,
    newUsersThisWeek,
    avgAccuracy,
    totalXpDistributed: totalXp,
  });
}
