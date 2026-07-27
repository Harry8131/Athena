import { supabase } from "@/lib/supabase/client";
import { compositeToPercentile } from "@/lib/ranks";

// Returns YYYY-MM-DD in user's local timezone (works on UTC servers too)
export function localDate(timezone: string, date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(date);
}

export async function getProfileData(userId: string) {
  const [userRes, questsRes, mcatAttemptsRes, scheduledDaysRes] = await Promise.all([
    (supabase as any)
      .from("users")
      .select("display_name, avatar_url, created_at, target_score, best_streak, total_xp, current_composite, timezone")
      .eq("id", userId)
      .limit(1)
      .maybeSingle(),
    (supabase as any)
      .from("daily_quests")
      .select("quest_date, status, correct_count, total_questions, xp_earned, time_elapsed_seconds")
      .eq("user_id", userId)
      .order("quest_date", { ascending: false }),
    (supabase as any)
      .from("mcat_attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "completed"),
    (supabase as any)
      .from("scheduled_days")
      .select("day_of_week")
      .eq("user_id", userId),
  ]);

  const userRecord = userRes.data;
  const quests = questsRes.data ?? [];
  const practiceTestsTaken = mcatAttemptsRes.count ?? 0;

  // Use user's timezone (fallback to UTC) for all date calculations
  const tz: string = userRecord?.timezone ?? "UTC";
  const today = localDate(tz);

  const completedQuests = quests.filter((q: any) => q.status === "completed");
  const totalQuestions = completedQuests.reduce((s: number, q: any) => s + (q.total_questions ?? 0), 0);
  const totalCorrect = completedQuests.reduce((s: number, q: any) => s + (q.correct_count ?? 0), 0);
  const totalTimeSeconds = completedQuests.reduce((s: number, q: any) => s + (q.time_elapsed_seconds ?? 0), 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  // Streak from daily quests
  let streak = 0;
  if (completedQuests.length > 0) {
    const daysSince = Math.floor(
      (new Date(today).getTime() - new Date(completedQuests[0].quest_date).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSince <= 1) {
      streak = 1;
      for (let i = 1; i < completedQuests.length; i++) {
        const curr = new Date(completedQuests[i].quest_date);
        const prev = new Date(completedQuests[i - 1].quest_date);
        const diff = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 1) streak++;
        else break;
      }
    }
  }

  // Weekly streak days — computed in user's timezone
  const completedDates = new Set(completedQuests.map((q: any) => q.quest_date as string));
  const DAY_ABBREVS = ["S", "M", "T", "W", "T", "F", "S"];

  // Find Sunday of current week in user's timezone
  const todayInTz = new Date(new Date().toLocaleString("en-US", { timeZone: tz }));
  const sundayInTz = new Date(todayInTz);
  sundayInTz.setDate(todayInTz.getDate() - todayInTz.getDay());

  const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const scheduledDayNames = new Set(
    (scheduledDaysRes?.data ?? []).map((s: { day_of_week: string }) => s.day_of_week)
  );

  const weeklyStreakDays = DAY_ABBREVS.map((abbrev, idx) => {
    const d = new Date(sundayInTz);
    d.setDate(sundayInTz.getDate() + idx);
    const dateStr = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(d);
    const completed = completedDates.has(dateStr);
    
    // Check if this day of the week is actually in the user's schedule
    const dayName = DAY_NAMES[idx];
    const isScheduledDay = scheduledDayNames.has(dayName);
    
    // Only mark as missed (red) if it was a scheduled study day AND not completed
    const isPast = dateStr < today && !completed && isScheduledDay;
    
    return { day: abbrev, completed, isPast };
  });

  const totalXp = userRecord?.total_xp ?? 0;
  const bestStreak = Math.max(userRecord?.best_streak ?? 0, streak);
  const composite = (userRecord?.current_composite as number | null) ?? null;
  const percentile = composite ? compositeToPercentile(composite) : null;

  return {
    user: userRecord
      ? {
          displayName: userRecord.display_name as string | null,
          avatarUrl: userRecord.avatar_url as string | null,
          createdAt: userRecord.created_at as string,
          targetScore: userRecord.target_score as number | null,
          bestStreak,
        }
      : null,
    totalXp,
    questsCompleted: completedQuests.length,
    totalQuestions,
    totalTimeSeconds,
    accuracy,
    streak,
    bestStreak,
    composite,
    percentile,
    practiceTestsTaken,
    weeklyStreakDays,
  };
}
