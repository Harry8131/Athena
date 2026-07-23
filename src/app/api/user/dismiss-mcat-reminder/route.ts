import { auth } from "@clerk/nextjs/server";
import { updateUser } from "@/lib/db/queries/users";
import { NextResponse } from "next/server";

export async function POST() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await updateUser(clerkId, { mcatExpiredPromptDismissedAt: new Date().toISOString() });
  return NextResponse.json({ ok: true });
}
