import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getProgressData } from "@/lib/db/queries/progress";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const url = new URL(req.url);
  const daysParam = url.searchParams.get("days");
  const days = daysParam ? parseInt(daysParam, 10) : 30;

  const data = await getProgressData(user.id, user.timezone, days);

  return NextResponse.json({
    user: {
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      targetScore: user.targetScore ?? null,
      skillScore: user.skillScore ?? null,
    },
    ...data,
  });
}
