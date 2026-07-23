import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { updateTopic, deleteTopic } from "@/lib/db/queries/admin";

export async function PATCH(req: Request, { params }: { params: Promise<{ topicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { topicId } = await params;
  const body = await req.json();
  const allowed = ["name", "slug", "subject", "icon", "order_index", "color_scheme", "overview"];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: "No valid fields" }, { status: 400 });

  const { data, error } = await updateTopic(topicId, updates);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ topic: data });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ topicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { topicId } = await params;
  const { error } = await deleteTopic(topicId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
