import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { updateSubtopic, deleteSubtopic } from "@/lib/db/queries/admin";

export async function PATCH(req: Request, { params }: { params: Promise<{ subtopicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { subtopicId } = await params;
  const body = await req.json();
  const allowed = ["name", "slug", "order_index", "description", "difficulty", "estimated_minutes"];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: "No valid fields" }, { status: 400 });

  const { data, error } = await updateSubtopic(subtopicId, updates);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ subtopic: data });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ subtopicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { subtopicId } = await params;
  const { error } = await deleteSubtopic(subtopicId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
