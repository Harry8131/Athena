import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId, updateUser } from "@/lib/db/queries/users";
import {
  createSchedules,
  getUserSchedules,
} from "@/lib/db/queries/schedules";
import { createSessions } from "@/lib/db/queries/sessions";
import { supabase } from "@/lib/supabase/client";
import { upsertOnboardingProgress } from "@/lib/db/queries/onboarding";
import { generateSessionDates } from "@/lib/schedule-utils";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json();
  type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
  const { slots, timezone, targetScore, mcatTestDate } = body as {
    slots: {
      dayOfWeek: DayOfWeek;
      startTime: string;
      endTime: string;
    }[];
    timezone?: string;
    targetScore?: number;
    mcatTestDate?: string;
  };

  if (!slots || slots.length === 0) {
    return NextResponse.json(
      { error: "At least one time slot is required" },
      { status: 400 }
    );
  }

  // Snapshot old schedule IDs BEFORE creating new ones — if create fails, old data stays intact
  const existingSchedules = await getUserSchedules(user.id);
  const oldScheduleIds = existingSchedules.map((s) => s.id);

  // Create new schedules and sessions first
  const createdSchedules = await createSchedules(
    slots.map((s) => ({
      userId: user.id,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
    }))
  );

  // Generate 4 weeks of sessions
  const sessionDates = generateSessionDates(
    createdSchedules.map((s) => ({
      id: s.id,
      dayOfWeek: s.dayOfWeek as any,
    })),
    4
  );

  await createSessions(
    sessionDates.map((s) => ({
      userId: user.id,
      scheduleId: s.scheduleId,
      scheduledDate: s.scheduledDate,
    }))
  );

  // New data is safely created — now remove old schedules (sessions cascade-delete via FK)
  if (oldScheduleIds.length > 0) {
    await supabase.from("schedules").delete().in("id", oldScheduleIds);
  }

  // Mark onboarding complete and save timezone
  await upsertOnboardingProgress(user.id, { currentStep: "completed" });
  await updateUser(clerkId, {
    onboardingCompleted: true,
    ...(timezone ? { timezone } : {}),
    ...(targetScore ? { targetScore } : {}),
    ...(mcatTestDate ? { mcatTestDate } : {}),
  });

  return NextResponse.json({
    schedules: createdSchedules.length,
    sessions: sessionDates.length,
  });
}
