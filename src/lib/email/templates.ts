const appUrl = process.env.APP_URL ?? "https://athena-pov.com";

// ── Shared design tokens ─────────────────────────────────────────────────────

const base = `margin:0;padding:0;background:#060d16;font-family:Georgia,'Times New Roman',serif;`;

const wrapper = `max-width:580px;margin:40px auto;background:#0a0f14;border-radius:16px;overflow:hidden;border:1px solid rgba(104,178,152,0.20);box-shadow:0 8px 40px rgba(0,0,0,0.6);`;

const accentLine = `height:1px;background:linear-gradient(to right,transparent,#68b298,transparent);box-shadow:0 0 12px #68b298;`;

const logo = `
<tr>
  <td style="padding:28px 36px 20px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.06);">
    <div style="${accentLine}margin-bottom:20px;"></div>
    <span style="font-family:Georgia,serif;font-size:28px;color:#f4f0e6;letter-spacing:-0.02em;">
      athena<span style="color:#68b298;">.</span>
    </span>
  </td>
</tr>`;

const footer = `
<tr>
  <td style="padding:20px 36px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
    <div style="${accentLine}margin-bottom:16px;"></div>
    <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.25);font-family:-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:0.05em;">
      ATHENA MCAT PREP &nbsp;·&nbsp; <a href="${appUrl}" style="color:#68b298;text-decoration:none;">athena-pov.com</a>
    </p>
  </td>
</tr>`;

const tag = (text: string) =>
  `<p style="margin:0 0 12px;font-size:10px;font-weight:700;letter-spacing:0.15em;color:#68b298;text-transform:uppercase;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">${text}</p>`;

const btn = (text: string, href: string) =>
  `<a href="${href}" style="display:inline-block;padding:14px 40px;background:#68b298;color:#000000;text-decoration:none;border-radius:10px;font-size:14px;font-weight:700;letter-spacing:0.06em;font-family:-apple-system,BlinkMacSystemFont,sans-serif;box-shadow:0 0 24px rgba(104,178,152,0.35);">${text}</a>`;

const muted = `margin:20px 0 0;font-size:12px;color:rgba(255,255,255,0.30);line-height:1.6;font-family:-apple-system,BlinkMacSystemFont,sans-serif;`;

// ── Quest Available ──────────────────────────────────────────────────────────

export function questAvailableEmailHtml({
  displayName,
  tier,
  totalXp,
}: {
  displayName: string;
  tier: string;
  totalXp: number;
}) {
  return {
    subject: "⚔️ Your MCAT Quest is Ready",
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      ${tag(`${tier} &nbsp;·&nbsp; ${totalXp.toLocaleString()} XP`)}
      <h1 style="margin:0 0 14px;font-size:30px;font-weight:700;color:#ffffff;font-family:Georgia,serif;letter-spacing:-0.01em;">
        Your Quest Awaits, ${displayName}
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        Today's 20-question MCAT quest is ready. Complete it to earn XP,
        keep your streak alive, and move closer to your target score.
      </p>
      ${btn("Begin Today's Quest", `${appUrl}/dashboard`)}
      <p style="${muted}">Consistency is everything. Top MCAT scorers practice every single day.</p>
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}

// ── Quest Missed ─────────────────────────────────────────────────────────────

export function questMissedEmailHtml({
  displayName,
  streak,
}: {
  displayName: string;
  streak: number;
}) {
  const streakMsg =
    streak > 0
      ? `You have a <strong style="color:#68b298;">${streak}-day streak</strong> — don't let it break tonight.`
      : `Jump back in and start building your streak today.`;

  return {
    subject: "⏰ You haven't done today's quest yet",
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      <p style="margin:0 0 12px;font-size:36px;">⏰</p>
      ${tag("Study Reminder")}
      <h1 style="margin:0 0 14px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        Hey ${displayName}, still time!
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        ${streakMsg}<br><br>
        Your MCAT quest is waiting. It only takes 15–20 minutes.
      </p>
      ${btn("Complete My Quest", `${appUrl}/dashboard`)}
      <p style="${muted}">Every question counts. Your future self will thank you.</p>
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}

// ── Streak Milestone ─────────────────────────────────────────────────────────

export function streakMilestoneEmailHtml({
  displayName,
  streak,
  tier,
}: {
  displayName: string;
  streak: number;
  tier: string;
}) {
  const milestoneEmoji =
    streak >= 30 ? "🏆" : streak >= 14 ? "👑" : streak >= 7 ? "⚔️" : "🔥";

  const milestoneMsg =
    streak >= 30
      ? "30 days straight. That's elite-level dedication."
      : streak >= 14
      ? "2 weeks of consistent practice. You're building real momentum."
      : streak >= 7
      ? "One full week! You're forming a powerful habit."
      : "3 days strong! Keep going — habits are built in consistency.";

  return {
    subject: `${milestoneEmoji} ${streak}-Day Streak — You're on fire!`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      <p style="margin:0 0 16px;font-size:48px;">${milestoneEmoji}</p>
      ${tag(`${streak}-Day Streak &nbsp;·&nbsp; ${tier}`)}
      <h1 style="margin:0 0 14px;font-size:30px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        ${displayName}, you're on fire!
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        ${milestoneMsg}<br><br>
        Studies show students who practice daily score <strong style="color:#ffffff;">15+ points higher</strong>
        on the MCAT. You're living proof.
      </p>
      ${btn("Keep the Streak Going", `${appUrl}/dashboard`)}
      <p style="${muted}">Check your badges on the Profile page — you may have unlocked new ones!</p>
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}

// ── Weekly Summary ───────────────────────────────────────────────────────────

export function weeklySummaryEmailHtml({
  displayName,
  questsDone,
  accuracy,
  xpEarned,
  totalXp,
  streak,
  composite,
  tier,
}: {
  displayName: string;
  questsDone: number;
  accuracy: number;
  xpEarned: number;
  totalXp: number;
  streak: number;
  composite: number | null;
  tier: string;
}) {
  const grade =
    accuracy >= 90 ? "Excellent" : accuracy >= 75 ? "Good" : accuracy >= 60 ? "Keep Going" : "Needs Work";

  const gradeColor =
    accuracy >= 90 ? "#68b298" : accuracy >= 75 ? "#68b298" : accuracy >= 60 ? "#3b82f6" : "rgba(255,255,255,0.5)";

  const statRow = (label: string, value: string) => `
    <tr>
      <td style="padding:11px 0;font-size:13px;color:rgba(255,255,255,0.50);border-bottom:1px solid rgba(255,255,255,0.06);font-family:-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:0.03em;">${label}</td>
      <td style="padding:11px 0;font-size:13px;font-weight:700;color:#ffffff;text-align:right;border-bottom:1px solid rgba(255,255,255,0.06);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">${value}</td>
    </tr>`;

  return {
    subject: `📊 Your Week in Review — ${questsDone} quest${questsDone !== 1 ? "s" : ""} done`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:36px 36px 24px;">
      ${tag(`Weekly Summary &nbsp;·&nbsp; ${tier}`)}
      <h1 style="margin:0 0 8px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        Great week, ${displayName}!
      </h1>
      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.45);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        Performance Grade: <strong style="color:${gradeColor};">${grade}</strong>
      </p>
    </td></tr>

    <tr><td style="padding:0 36px 32px;">
      <div style="width:100%;height:1px;background:rgba(104,178,152,0.15);margin-bottom:4px;"></div>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${statRow("Quests Completed", `${questsDone} / 7`)}
        ${statRow("Average Accuracy", `${accuracy}%`)}
        ${statRow("XP This Week", `+${xpEarned} XP`)}
        ${statRow("Total XP", `${totalXp.toLocaleString()} XP`)}
        ${statRow("Current Streak", `${streak} days 🔥`)}
        ${composite ? statRow("MCAT Composite", `${composite} / 528`) : ""}
      </table>
    </td></tr>

    <tr><td style="padding:0 36px 36px;text-align:center;">
      ${questsDone >= 5
        ? `<p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.55);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">Amazing consistency this week! Keep showing up.</p>`
        : questsDone >= 3
        ? `<p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.55);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">Good effort! Try to hit 5–7 quests next week for maximum gains.</p>`
        : `<p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.55);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">Let's do better next week — even 1 quest a day makes a huge difference.</p>`
      }
      ${btn("Start This Week Strong", `${appUrl}/dashboard`)}
    </td></tr>

    ${footer}
  </table>
</body></html>`,
  };
}

// ── MCAT Test-Date Reminder ──────────────────────────────────────────────────

export function mcatReminderEmailHtml({
  displayName,
  daysUntilTest,
  checkpoint,
  tone,
  skillScore,
  targetScore,
}: {
  displayName: string;
  daysUntilTest: number;
  checkpoint: "90d" | "30d" | "14d" | "final_week";
  tone: "urgent" | "steady" | "reassuring";
  skillScore: number | null;
  targetScore: number;
}) {
  const checkpointLabel =
    checkpoint === "90d" ? "90 Days To Go" :
    checkpoint === "30d" ? "30 Days To Go" :
    checkpoint === "14d" ? "14 Days To Go" :
    "Final Week";

  const subject =
    checkpoint === "final_week"
      ? `⏳ ${daysUntilTest} day${daysUntilTest === 1 ? "" : "s"} until your MCAT`
      : `📅 ${daysUntilTest} days until your MCAT — here's where you stand`;

  const toneCopy =
    tone === "urgent"
      ? "Your Skill Score shows there's real ground to make up. This is the right moment to lock in a focused plan, not push it off further."
      : tone === "reassuring"
      ? "You're in a strong position heading into test day. Stay consistent and keep sharpening your weaker topics."
      : "You're making solid progress. Keep the momentum going as test day gets closer.";

  const statRow = (label: string, value: string) => `
    <tr>
      <td style="padding:11px 0;font-size:13px;color:rgba(255,255,255,0.50);border-bottom:1px solid rgba(255,255,255,0.06);font-family:-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:0.03em;">${label}</td>
      <td style="padding:11px 0;font-size:13px;font-weight:700;color:#ffffff;text-align:right;border-bottom:1px solid rgba(255,255,255,0.06);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">${value}</td>
    </tr>`;

  return {
    subject,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:36px 36px 24px;">
      ${tag(checkpointLabel)}
      <h1 style="margin:0 0 8px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        ${daysUntilTest} day${daysUntilTest === 1 ? "" : "s"} left, ${displayName}
      </h1>
      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.45);font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        Here's a quick check-in on where you stand.
      </p>
    </td></tr>

    <tr><td style="padding:0 36px 32px;">
      <div style="width:100%;height:1px;background:rgba(104,178,152,0.15);margin-bottom:4px;"></div>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${statRow("Days Until Test", `${daysUntilTest}`)}
        ${statRow("Skill Score", skillScore !== null ? `${skillScore} / 100` : "Not yet assessed")}
        ${statRow("Target MCAT Score", `${targetScore}`)}
      </table>
    </td></tr>

    <tr><td style="padding:0 36px 36px;text-align:center;">
      <p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.55);line-height:1.7;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">${toneCopy}</p>
      ${btn("Continue Studying", `${appUrl}/dashboard`)}
    </td></tr>

    ${footer}
  </table>
</body></html>`,
  };
}

// ── Waitlist Confirmation ────────────────────────────────────────────────────

export function waitlistConfirmationEmailHtml({ email }: { email: string }) {
  return {
    subject: "You're on the Athena waitlist!",
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      ${tag("Early Access Confirmed")}
      <h1 style="margin:0 0 14px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        You're on the list! 🎉
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 8px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        Thanks for joining the Athena waitlist. We'll reach out to <strong style="color:#ffffff;">${email}</strong> as soon as early access opens.
      </p>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        Waitlist members get priority access and a discounted rate locked in for life.
      </p>
      ${btn("Learn More About Athena", appUrl)}
      <p style="${muted}">Athena covers all 4 MCAT sections — C/P, CARS, B/B, and P/S — with AI-powered adaptive lessons, 3,000+ questions, and real-time score tracking.</p>
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}

// ── Friend Request Notification ──────────────────────────────────────────────

export function friendRequestEmailHtml({ inviterName }: { inviterName: string }) {
  return {
    subject: `${inviterName} sent you a friend request on Athena`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      ${tag("Friend Request")}
      <h1 style="margin:0 0 14px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        ${inviterName} wants to compete with you!
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        You have a new friend request on <strong style="color:#ffffff;">Athena MCAT Prep</strong>.
        Accept it and start competing on the leaderboard together.
      </p>
      ${btn("Go to Dashboard", `${appUrl}/dashboard`)}
      <p style="${muted}">Log in to Athena to view and accept your friend request.</p>
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}

// ── Friend Invite (new user) ─────────────────────────────────────────────────

export function friendInviteEmailHtml({
  inviterName,
  friendEmail,
}: {
  inviterName: string;
  friendEmail: string;
}) {
  return {
    subject: `${inviterName} invited you to Athena MCAT Prep`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      ${tag("You're Invited")}
      <h1 style="margin:0 0 14px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        ${inviterName} wants to study with you!
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        Join <strong style="color:#ffffff;">Athena</strong> — the AI-powered MCAT prep platform.
        Compete with ${inviterName}, track each other's scores, and ace the MCAT together.
      </p>
      ${btn("Join Athena Free", `${appUrl}/sign-up`)}
      <p style="${muted}">Sign up with <strong style="color:rgba(255,255,255,0.5);">${friendEmail}</strong> so ${inviterName} can find you automatically.</p>
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}

// ── Legacy ───────────────────────────────────────────────────────────────────

export function welcomeEmailHtml({ displayName }: { displayName: string }) {
  return {
    subject: "Welcome to Athena MCAT Prep",
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="${base}">
  <table width="100%" cellpadding="0" cellspacing="0" style="${wrapper}">
    ${logo}
    <tr><td style="padding:40px 36px;text-align:center;">
      <h1 style="margin:0 0 14px;font-size:28px;font-weight:700;color:#ffffff;font-family:Georgia,serif;">
        Welcome to Athena, ${displayName}!
      </h1>
      <div style="width:48px;height:1px;background:#68b298;margin:0 auto 20px;box-shadow:0 0 8px #68b298;"></div>
      <p style="margin:0 0 32px;font-size:15px;color:rgba(255,255,255,0.65);line-height:1.8;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
        You're all set to start your MCAT prep journey. Complete daily quests,
        earn XP, and track your score progress.
      </p>
      ${btn("Go to Dashboard", `${appUrl}/dashboard`)}
    </td></tr>
    ${footer}
  </table>
</body></html>`,
  };
}
