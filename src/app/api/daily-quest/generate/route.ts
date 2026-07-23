import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getTodaysQuestWithDetails } from "@/lib/db/queries/daily-quest";
import { generateQuestForDate } from "@/lib/adaptive/generate-quest";
import { localDateString } from "@/lib/utils";
import { NextResponse } from "next/server";

export async function POST() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const tz = user.timezone ?? "UTC";

  // Check if quest already exists for today (user's local timezone)
  const existing = await getTodaysQuestWithDetails(user.id, tz);
  if (existing) {
    return NextResponse.json(existing);
  }

  const today = localDateString(tz);
  const quest = await generateQuestForDate(
    user.id,
    today,
    user.currentComposite
  );

  if (!quest) {
    return NextResponse.json(
      { error: "Failed to generate quest" },
      { status: 500 }
    );
  }

  const result = await getTodaysQuestWithDetails(user.id, tz);
  return NextResponse.json(result);
}
