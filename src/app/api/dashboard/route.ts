import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getDashboardData } from "@/lib/db/queries/dashboard";
import { NextResponse } from "next/server";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const data = await getDashboardData(user.id, user.timezone);

  return NextResponse.json({
    user: {
      displayName: user.displayName,
      skillScore: user.skillScore,
      avatarUrl: user.avatarUrl,
      targetScore: user.targetScore ?? null,
      currentComposite: user.currentComposite ?? null,
      currentCp: user.currentCp ?? null,
      currentCars: user.currentCars ?? null,
      currentBb: user.currentBb ?? null,
      currentPs: user.currentPs ?? null,
      startComposite: user.startComposite ?? null,
    },
    ...data,
  });
}
