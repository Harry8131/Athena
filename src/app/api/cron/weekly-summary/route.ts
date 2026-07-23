import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { weeklySummaryEmailHtml } from "@/lib/email/templates";
import { getTier } from "@/lib/ranks";

function calcStreak(dates: string[]): number {
  if (!dates.length) return 0;
  let streak = 1;
  for (let i = 1; i < dates.length; i++) {
    const diff = Math.round(
      (new Date(dates[i - 1]).getTime() - new Date(dates[i]).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date().toISOString().split("T")[0];
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const weekStart = sevenDaysAgo.toISOString().split("T")[0];

  // Get all quests from this week
  const { data: weekQuests } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id, correct_count, total_questions, xp_earned, status, quest_date")
    .eq("status", "completed")
    .gte("quest_date", weekStart)
    .lte("quest_date", today);

  if (!weekQuests?.length) return NextResponse.json({ sent: 0 });

  // Group by user
  const userStats: Record<
    string,
    { questsDone: number; totalCorrect: number; totalQuestions: number; xpEarned: number }
  > = {};
  for (const q of weekQuests) {
    if (!userStats[q.user_id]) {
      userStats[q.user_id] = { questsDone: 0, totalCorrect: 0, totalQuestions: 0, xpEarned: 0 };
    }
    userStats[q.user_id].questsDone++;
    userStats[q.user_id].totalCorrect += q.correct_count ?? 0;
    userStats[q.user_id].totalQuestions += q.total_questions ?? 0;
    userStats[q.user_id].xpEarned += q.xp_earned ?? 0;
  }

  const userIds = Object.keys(userStats);

  const { data: users } = await supabaseAdmin
    .from("users")
    .select("id, email, display_name, total_xp, current_composite")
    .in("id", userIds)
    .not("email", "is", null);

  // Get all completed quests for streak calculation
  const { data: allCompletedQuests } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id, quest_date")
    .eq("status", "completed")
    .in("user_id", userIds)
    .order("quest_date", { ascending: false });

  const userQuestDates: Record<string, string[]> = {};
  for (const q of allCompletedQuests ?? []) {
    if (!userQuestDates[q.user_id]) userQuestDates[q.user_id] = [];
    userQuestDates[q.user_id].push(q.quest_date);
  }

  let sent = 0;
  for (const user of users ?? []) {
    const stats = userStats[user.id];
    if (!stats) continue;

    const accuracy =
      stats.totalQuestions > 0
        ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
        : 0;

    const tier = getTier(user.total_xp ?? 0);
    const streak = calcStreak(userQuestDates[user.id] ?? []);

    const { subject, html } = weeklySummaryEmailHtml({
      displayName: user.display_name ?? "Scholar",
      questsDone: stats.questsDone,
      accuracy,
      xpEarned: stats.xpEarned,
      totalXp: user.total_xp ?? 0,
      streak,
      composite: user.current_composite ?? null,
      tier: `${tier.emoji} ${tier.name}`,
    });

    await sendEmail({ to: user.email!, subject, html });
    sent++;
  }

  return NextResponse.json({ sent });
}
