import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { searchUsers, getUserIdsActiveOnDate, getLastQuestDateByUser, getQuestionsAnsweredByUser } from "@/lib/db/queries/admin";
import { compositeToPercentile } from "@/lib/ranks";

export async function GET(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") ?? "";
  const sortBy = searchParams.get("sortBy") ?? "created_at";
  const order = searchParams.get("order") === "asc";
  const page = parseInt(searchParams.get("page") ?? "1");
  const pageSize = 20;

  const { data, count } = await searchUsers({ search, sortBy, ascending: order, page, pageSize });

  // Get today's completed quests per user
  const today = new Date().toISOString().split("T")[0];
  const activeToday = await getUserIdsActiveOnDate(today);

  // Get last quest date per user
  const userIds = data.map((u: any) => u.id);
  const lastQuestMap = await getLastQuestDateByUser(userIds);
  const questionsMap = await getQuestionsAnsweredByUser(userIds);

  const users = data.map((u: any) => ({
    id: u.id,
    displayName: u.display_name,
    email: u.email,
    composite: u.current_composite,
    percentile: u.current_composite ? compositeToPercentile(u.current_composite) : null,
    questionsAnswered: questionsMap[u.id] ?? 0,
    bestStreak: u.best_streak ?? 0,
    createdAt: u.created_at,
    activeToday: activeToday.has(u.id),
    lastActive: lastQuestMap[u.id] ?? null,
  }));

  return NextResponse.json({ users, total: count, page, pageSize });
}
