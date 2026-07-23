import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllSubtopicsWithTopic } from "@/lib/db/queries/admin";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const data = await getAllSubtopicsWithTopic();
  return NextResponse.json({ subtopics: data });
}
