import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminUserDetail, updateAdminUser, deleteAdminUser } from "@/lib/db/queries/admin";

export async function GET(_req: Request, { params }: { params: Promise<{ userId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { userId } = await params;

  const { user, quests, mcatAttempts } = await getAdminUserDetail(userId);

  const completedQuests = quests.filter((q: any) => q.status === "completed" && (q.total_questions ?? 0) > 0);
  const totalCorrect = completedQuests.reduce((s: number, q: any) => s + (q.correct_count ?? 0), 0);
  const totalAnswered = completedQuests.reduce((s: number, q: any) => s + (q.total_questions ?? 0), 0);
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  return NextResponse.json({
    user,
    quests,
    accuracy,
    totalAnswered,
    mcatAttempts,
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ userId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { userId } = await params;
  const body = await req.json();
  const allowed = ["display_name", "target_score", "current_composite", "current_cp", "current_cars", "current_bb", "current_ps"];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: "No valid fields" }, { status: 400 });
  const { data, error } = await updateAdminUser(userId, updates);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ user: data });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ userId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { userId } = await params;
  try {
    await deleteAdminUser(userId);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
