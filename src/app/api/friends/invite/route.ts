import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { supabase } from "@/lib/supabase/client";
import { sendEmail } from "@/lib/email/send";
import { friendRequestEmailHtml, friendInviteEmailHtml } from "@/lib/email/templates";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const inviterName = user.displayName || user.email.split("@")[0];

  const { data: friendUser } = await supabase
    .from("users")
    .select("id, email")
    .eq("email", email)
    .limit(1)
    .maybeSingle();

  // Friend not on Athena yet — send invite email
  if (!friendUser) {
    const { subject, html } = friendInviteEmailHtml({ inviterName, friendEmail: email });
    sendEmail({ to: email, subject, html }).catch(console.error);
    return NextResponse.json({ message: "Invite sent!" });
  }

  if (friendUser.id === user.id) {
    return NextResponse.json({ error: "Cannot add yourself" }, { status: 400 });
  }

  // Check if friendship already exists
  const { data: existing } = await supabase
    .from("friendships")
    .select("id")
    .eq("user_id", user.id)
    .eq("friend_user_id", friendUser.id)
    .limit(1)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "Friend request already exists" }, { status: 409 });
  }

  const { data: friendship } = await supabase
    .from("friendships")
    .insert({
      user_id: user.id,
      friend_user_id: friendUser.id,
      status: "pending",
    })
    .select()
    .single();

  // Notify existing friend via email
  const { subject, html } = friendRequestEmailHtml({ inviterName });
  sendEmail({ to: friendUser.email, subject, html }).catch(console.error);

  return NextResponse.json({ friendship, message: "Friend request sent!" });
}
