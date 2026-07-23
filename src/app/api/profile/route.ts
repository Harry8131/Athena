import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId, updateUser } from "@/lib/db/queries/users";
import { getProfileData } from "@/lib/db/queries/profile";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const profileData = await getProfileData(user.id);

  return NextResponse.json({
    user: profileData.user,
    questsCompleted: profileData.questsCompleted,
    totalQuestions: profileData.totalQuestions,
    totalTimeSeconds: profileData.totalTimeSeconds,
    accuracy: profileData.accuracy,
    streak: profileData.streak,
    bestStreak: profileData.bestStreak,
    composite: profileData.composite,
    percentile: profileData.percentile,
    practiceTestsTaken: profileData.practiceTestsTaken,
    weeklyStreakDays: profileData.weeklyStreakDays,
  });
}

export async function PATCH(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : null;

  if (!displayName || displayName.length === 0 || displayName.length > 50) {
    return NextResponse.json({ error: "Display name must be 1-50 characters" }, { status: 400 });
  }

  const updated = await updateUser(clerkId, { displayName });
  if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({ displayName: updated.displayName });
}
