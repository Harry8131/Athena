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

  await supabase
    .from("friendships")
    .delete()
    .eq("user_id", requesterId)
    .eq("friend_user_id", user.id)
    .eq("status", "pending");

  return NextResponse.json({ success: true });
}
