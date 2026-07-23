import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getTodaysQuestWithDetails } from "@/lib/db/queries/daily-quest";
import { generateQuestForDate } from "@/lib/adaptive/generate-quest";
import { localDateString } from "@/lib/utils";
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

  const tz = user.timezone ?? "UTC";

  // Check if quest exists for today (using user's local timezone)
  let result = await getTodaysQuestWithDetails(user.id, tz);

  // Auto-generate if no quest exists yet
  if (!result) {
    try {
      const today = localDateString(tz);
      await generateQuestForDate(user.id, today, user.currentComposite);
      result = await getTodaysQuestWithDetails(user.id, tz);
    } catch (e) {
      console.error("Failed to auto-generate quest:", e);
    }
  }

  return NextResponse.json({
    quest: result?.quest ?? null,
    problems: result?.problems ?? null,
  });
}
