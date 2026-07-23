import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { mcatReminderEmailHtml } from "@/lib/email/templates";
import { daysUntil, getCheckpoint, toneForGap } from "@/lib/mcat-reminder";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date().toISOString().split("T")[0];

  const { data: users } = await supabaseAdmin
    .from("users")
    .select(
      "id, email, display_name, skill_score, target_score, mcat_test_date, mcat_reminder_90d_sent_at, mcat_reminder_30d_sent_at, mcat_reminder_14d_sent_at, mcat_reminder_last_daily_sent_date"
    )
    .not("email", "is", null)
    .not("mcat_test_date", "is", null);

  let sent = 0;

  for (const user of users ?? []) {
    const daysUntilTest = daysUntil(user.mcat_test_date as string);
    const checkpoint = getCheckpoint(daysUntilTest);

    // Expired (test date already passed) is handled by the dashboard banner,
    // not this cron — nothing to email at that point.
    if (checkpoint === null || checkpoint === "expired") continue;

    const sentColumn =
      checkpoint === "90d" ? "mcat_reminder_90d_sent_at" :
      checkpoint === "30d" ? "mcat_reminder_30d_sent_at" :
      checkpoint === "14d" ? "mcat_reminder_14d_sent_at" :
      "mcat_reminder_last_daily_sent_date";

    const alreadySent =
      checkpoint === "final_week"
        ? user.mcat_reminder_last_daily_sent_date === today
        : user[sentColumn as "mcat_reminder_90d_sent_at" | "mcat_reminder_30d_sent_at" | "mcat_reminder_14d_sent_at"] !== null;

    if (alreadySent) continue;

    const tone = toneForGap(user.skill_score ?? null, user.target_score ?? 0);

    const { subject, html } = mcatReminderEmailHtml({
      displayName: user.display_name ?? "Scholar",
      daysUntilTest,
      checkpoint,
      tone,
      skillScore: user.skill_score ?? null,
      targetScore: user.target_score ?? 0,
    });

    await sendEmail({ to: user.email!, subject, html });
    sent++;

    if (checkpoint === "final_week") {
      await supabaseAdmin
        .from("users")
        .update({ mcat_reminder_last_daily_sent_date: today })
        .eq("id", user.id);
    } else {
      await supabaseAdmin
        .from("users")
        .update({ [sentColumn]: new Date().toISOString() })
        .eq("id", user.id)
        .is(sentColumn, null);
    }
  }

  return NextResponse.json({ sent });
}
