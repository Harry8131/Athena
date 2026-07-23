import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { questAvailableEmailHtml } from "@/lib/email/templates";
import { getTier } from "@/lib/ranks";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date().toISOString().split("T")[0];

  const { data: activeUsers } = await supabaseAdmin
    .from("users")
    .select("id, email, display_name, total_xp")
    .not("email", "is", null);

  if (!activeUsers?.length) return NextResponse.json({ sent: 0 });

  // Get users who already completed today's quest
  const { data: completedToday } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id")
    .eq("quest_date", today)
    .eq("status", "completed");

  const completedIds = new Set((completedToday ?? []).map((q) => q.user_id));

  // Only email users who have done at least 1 quest before (active users)
  const { data: everCompleted } = await supabaseAdmin
    .from("daily_quests")
    .select("user_id")
    .eq("status", "completed")
    .lt("quest_date", today);

  const everCompletedIds = new Set((everCompleted ?? []).map((q) => q.user_id));

  const toNotify = activeUsers.filter(
    (u) => !completedIds.has(u.id) && everCompletedIds.has(u.id)
  );

  let sent = 0;
  for (const user of toNotify) {
    const tier = getTier(user.total_xp ?? 0);
    const { subject, html } = questAvailableEmailHtml({
      displayName: user.display_name ?? "Scholar",
      tier: `${tier.emoji} ${tier.name}`,
      totalXp: user.total_xp ?? 0,
    });
    await sendEmail({ to: user.email!, subject, html });
    sent++;
  }

  return NextResponse.json({ sent });
}
