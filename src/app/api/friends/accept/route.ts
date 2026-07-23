import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { supabase } from "@/lib/supabase/client";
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

  const { requesterId } = await req.json();
  if (!requesterId) {
    return NextResponse.json({ error: "requesterId is required" }, { status: 400 });
  }

  // Update the pending request to accepted — select("id") lets us verify a row was actually found
  const { data: updated, error: updateError } = await supabase
    .from("friendships")
    .update({ status: "accepted" })
    .eq("user_id", requesterId)
    .eq("friend_user_id", user.id)
    .eq("status", "pending")
    .select("id");

  if (updateError) {
    return NextResponse.json({ error: "Failed to accept request" }, { status: 500 });
  }
  if (!updated || updated.length === 0) {
    return NextResponse.json({ error: "Friend request not found" }, { status: 404 });
  }

  // Create reverse friendship so both see each other on leaderboard
  const { data: existing } = await supabase
    .from("friendships")
    .select("id")
    .eq("user_id", user.id)
    .eq("friend_user_id", requesterId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("friendships")
      .update({ status: "accepted" })
      .eq("id", existing.id);
  } else {
    await supabase
      .from("friendships")
      .insert({ user_id: user.id, friend_user_id: requesterId, status: "accepted" });
  }

  return NextResponse.json({ success: true });
}
