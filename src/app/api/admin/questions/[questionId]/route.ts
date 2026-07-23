import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getQuestionById, updateQuestion, deleteQuestion } from "@/lib/db/queries/admin";

export async function GET(_req: Request, { params }: { params: Promise<{ questionId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { questionId } = await params;
  const data = await getQuestionById(questionId);
  return NextResponse.json({ question: data });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ questionId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { questionId } = await params;
  const body = await req.json();

  const updates: Record<string, any> = {};
  if (body.questionText !== undefined) updates.question_text = body.questionText;
  if (body.options !== undefined) updates.options = body.options;
  if (body.correctOption !== undefined) updates.correct_option = body.correctOption;
  if (body.explanation !== undefined) updates.explanation = body.explanation;
  if (body.difficultyLevel !== undefined) updates.difficulty_level = body.difficultyLevel;
  if (body.hint !== undefined) updates.hint = body.hint;
  if (body.subtopicId !== undefined) updates.subtopic_id = body.subtopicId;

  const { data, error } = await updateQuestion(questionId, updates);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ question: data });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ questionId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { questionId } = await params;
  try {
    await deleteQuestion(questionId);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
