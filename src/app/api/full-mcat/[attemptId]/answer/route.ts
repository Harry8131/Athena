import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import {
  getAttemptOwnership,
  getAnswerBySectionOrder,
  updateAnswer,
  updateAttemptPosition,
} from "@/lib/db/queries/full-mcat";
import { NextResponse } from "next/server";

export async function POST(req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const { attemptId } = await params;
  const { section, orderIndex, selectedOption, responseTimeMs } = await req.json();

  // Verify ownership
  const attempt = await getAttemptOwnership(attemptId, user.id);

  if (!attempt) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Get the answer row to check correct_option
  const answerRow = await getAnswerBySectionOrder(attemptId, section, orderIndex);

  if (!answerRow) return NextResponse.json({ error: "Question not found" }, { status: 404 });

  const correctOption = (answerRow?.problems as any)?.correct_option;
  const isCorrect = selectedOption === correctOption;

  await updateAnswer(answerRow.id, {
    selectedOption,
    isCorrect,
    responseTimeMs: responseTimeMs ?? null,
  });

  // Update current position in attempt
  await updateAttemptPosition(attemptId, section, orderIndex + 1);

  return NextResponse.json({ isCorrect });
}
