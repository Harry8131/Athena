import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { searchQuestions, getMaxProblemOrderIndex, createQuestion } from "@/lib/db/queries/admin";

export async function GET(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") ?? "";
  const subtopicId = searchParams.get("subtopicId") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1");
  const pageSize = 25;

  const { data, count } = await searchQuestions({ search, subtopicId, difficulty, page, pageSize });

  return NextResponse.json({ questions: data, total: count, page, pageSize });
}

export async function POST(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();

  const difficultyText: Record<number, string> = { 3: "easy", 5: "medium", 8: "hard" };

  // Get next order_index
  const maxOrderIndex = await getMaxProblemOrderIndex();
  const nextOrderIndex = maxOrderIndex + 1;

  const { data, error } = await createQuestion({
    source: "mcat",
    subtopic_id: body.subtopicId,
    question_text: body.questionText,
    options: body.options,
    correct_option: body.correctOption,
    explanation: body.explanation,
    difficulty_level: body.difficultyLevel,
    difficulty: difficultyText[body.difficultyLevel as number] ?? "medium",
    hint: body.hint ?? null,
    order_index: nextOrderIndex,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ question: data });
}
