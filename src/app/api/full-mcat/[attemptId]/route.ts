import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getAttemptForUser, getAttemptAnswersWithProblems } from "@/lib/db/queries/full-mcat";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const { attemptId } = await params;

  const [attempt, answers] = await Promise.all([
    getAttemptForUser(attemptId, user.id),
    getAttemptAnswersWithProblems(attemptId),
  ]);

  if (!attempt) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ attempt, answers });
}
