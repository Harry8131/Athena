import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { waitlistConfirmationEmailHtml } from "@/lib/email/templates";

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const normalized = email.trim().toLowerCase();

  try {
    // Send confirmation to user
    const confirmation = waitlistConfirmationEmailHtml({ email: normalized });
    const userResult = await sendEmail({ to: normalized, subject: confirmation.subject, html: confirmation.html });
    console.log("[waitlist] user email result:", JSON.stringify(userResult));

    // Notify admin
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail) {
      const adminResult = await sendEmail({
        to: adminEmail,
        subject: `New waitlist signup: ${normalized}`,
        html: `<p style="font-family:sans-serif;color:#fff;background:#111;padding:24px;border-radius:8px;">
          New waitlist signup: <strong>${normalized}</strong>
        </p>`,
      });
      console.log("[waitlist] admin email result:", JSON.stringify(adminResult));
    }
  } catch (err) {
    console.error("[waitlist] email error:", err);
  }

  return NextResponse.json({ success: true });
}
