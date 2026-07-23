import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createSubtopic } from "@/lib/db/queries/admin";

export async function POST(req: Request, { params }: { params: Promise<{ topicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { topicId } = await params;
  const body = await req.json();
  const allowed = ["name", "slug", "order_index", "description", "difficulty", "estimated_minutes"];
  const insert: Record<string, unknown> = { topic_id: topicId };
  for (const key of allowed) {
    if (key in body && body[key] !== "") insert[key] = body[key];
  }
  if (!insert.name || !insert.slug) return NextResponse.json({ error: "name and slug are required" }, { status: 400 });

  if (!insert.description) insert.description = "";
  if (!insert.estimated_minutes) insert.estimated_minutes = 0;
  if (!insert.learning_objectives) insert.learning_objectives = [];
  if (!insert.key_formulas) insert.key_formulas = [];
  if (!insert.common_mistakes) insert.common_mistakes = [];
  if (!insert.tips_and_tricks) insert.tips_and_tricks = [];
  if (!insert.prerequisite_subtopic_slugs) insert.prerequisite_subtopic_slugs = [];
  if (!insert.conceptual_overview) insert.conceptual_overview = {};

  const { data, error } = await createSubtopic(insert);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ subtopic: data });
}
