import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { questMissedEmailHtml } from "@/lib/email/templates";

function calcCurrentStreak(dates: string[]): number {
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

  const { data: activeUsers } = await supabaseAdmin
    .from("users")
    .select("id, email, display_name")
    .not("email", "is", null);

  if (!activeUsers?.length) return NextResponse.json({ sent: 0 });

  // Users who completed today
  const { data: completedToday } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id")
    .eq("quest_date", today)
    .eq("status", "completed");

  const completedIds = new Set((completedToday ?? []).map((q) => q.user_id));

  // Users who have done at least 1 quest in the last 7 days (recently active)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const cutoff = sevenDaysAgo.toISOString().split("T")[0];

  const { data: recentlyActive } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id")
    .eq("status", "completed")
    .gte("quest_date", cutoff)
    .lt("quest_date", today);

  const recentIds = new Set((recentlyActive ?? []).map((q) => q.user_id));

  const toNotify = activeUsers.filter(
    (u) => !completedIds.has(u.id) && recentIds.has(u.id)
  );

  if (!toNotify.length) return NextResponse.json({ sent: 0 });

  // Fetch quest dates for streak calculation (only for users we'll notify)
  const notifyIds = toNotify.map((u) => u.id);
  const { data: questDates } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id, quest_date")
    .eq("status", "completed")
    .in("user_id", notifyIds)
    .lt("quest_date", today)
    .order("quest_date", { ascending: false });

  const userQuestDates: Record<string, string[]> = {};
  for (const q of questDates ?? []) {
    if (!userQuestDates[q.user_id]) userQuestDates[q.user_id] = [];
    userQuestDates[q.user_id].push(q.quest_date);
  }

  let sent = 0;
  for (const user of toNotify) {
    const streak = calcCurrentStreak(userQuestDates[user.id] ?? []);
    const { subject, html } = questMissedEmailHtml({
      displayName: user.display_name ?? "Scholar",
      streak,
    });
    await sendEmail({ to: user.email!, subject, html });
    sent++;
  }

  return NextResponse.json({ sent });
}
