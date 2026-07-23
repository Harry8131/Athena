import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getRecentCompletedAttempts, getInProgressAttempt } from "@/lib/db/queries/full-mcat";
import { MCAT_COOLDOWN_MS } from "@/lib/mcat-sections";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const [history, currentAttempt] = await Promise.all([
    getRecentCompletedAttempts(user.id, 5),
    getInProgressAttempt(user.id),
  ]);

  const lastAttempt = history[0] ?? null;
  let canTakeTest = true;
  let nextAvailable: string | null = null;

  if (lastAttempt?.completed_at) {
    const elapsed = Date.now() - new Date(lastAttempt.completed_at).getTime();
    if (elapsed < MCAT_COOLDOWN_MS) {
      canTakeTest = false;
      nextAvailable = new Date(new Date(lastAttempt.completed_at).getTime() + MCAT_COOLDOWN_MS).toISOString();
    }
  }

  return NextResponse.json({
    canTakeTest,
    nextAvailable,
    history,
    currentAttempt,
  });
}
