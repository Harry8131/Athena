import { supabase } from "@/lib/supabase/client";
import { localDate } from "./profile";

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DAY_ABBREVS = ["S", "M", "T", "W", "T", "F", "S"];

export async function getDashboardData(userId: string, timezone?: string | null) {
  // User's own local calendar date (matches profile.ts) — not the server's
  // UTC date, so "today"/streak/weekly-progress agree with /profile and
  // /progress instead of drifting a day apart near midnight.
  const today = localDate(timezone ?? "UTC");
  const todayUTC = new Date(today + "T00:00:00Z");
  const todayDayOfWeek = DAY_NAMES[todayUTC.getUTCDay()];
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  // Weekly streak window — computed before the batch so it's available for JS filtering
  const startOfWeekUTC = new Date(todayUTC);
  startOfWeekUTC.setUTCDate(todayUTC.getUTCDate() - todayUTC.getUTCDay());
  const startOfWeekStr = startOfWeekUTC.toISOString().split("T")[0];

  // All independent queries in one parallel batch (was previously 4 separate sequential batches)
  const [
    upcomingSessionsRes,
    allSessionsRes,
    queueRes,
    allStatusSessionsRes,
    questHistoryRes,
    allScoresRes,
    weeklyScoresRes,
    topicsRes,
    subtopicsRes,
    todayScheduleRes,
    allScheduledDaysRes,
    friendRowsRes,
    pendingRequestsRes,
    userSessionsRes,
    userRecordRes,
  ] = await Promise.all([
    supabase
      .from("sessions")
      .select("id, scheduled_date, status, schedules!schedule_id(day_of_week, start_time, end_time)")
      .eq("user_id", userId)
      .gte("scheduled_date", today)
      .order("scheduled_date", { ascending: true })
      .limit(5),
    supabase
      .from("sessions")
      .select("id, scheduled_date, status, schedules!schedule_id(day_of_week, start_time)")
      .eq("user_id", userId)
      .order("scheduled_date", { ascending: false })
      .limit(10),
    supabase
      .from("learning_queue")
      .select("id, lesson_id, status, progress_pct, lessons!lesson_id(title, estimated_duration_minutes)")
      .eq("user_id", userId),
    supabase
      .from("sessions")
      .select("status")
      .eq("user_id", userId),
    supabase
      .from("daily_quests")
      .select("quest_date, status")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("quest_date", { ascending: false }),
    supabase
      .from("quiz_sessions")
      .select("score")
      .eq("user_id", userId)
      .eq("source", "mcat"),
    supabase
      .from("quiz_sessions")
      .select("score")
      .eq("user_id", userId)
      .eq("source", "mcat")
      .gte("created_at", sevenDaysAgo.toISOString()),
    supabase
      .from("topics")
      .select("id, slug, name, order_index")
      .order("order_index", { ascending: true }),
    supabase
      .from("subtopics")
      .select("id, topic_id"),
    supabase
      .from("schedules")
      .select("start_time")
      .eq("user_id", userId)
      .eq("day_of_week", todayDayOfWeek)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle(),
    // Fetch all active scheduled days for this user (to fix weekly streak coloring)
    supabase
      .from("schedules")
      .select("day_of_week")
      .eq("user_id", userId)
      .eq("is_active", true),
    supabase
      .from("friendships")
      .select("friend_user_id, users!friend_user_id(display_name, avatar_url)")
      .eq("user_id", userId)
      .eq("status", "accepted"),
    supabase
      .from("friendships")
      .select("user_id, users!user_id(display_name, avatar_url)")
      .eq("friend_user_id", userId)
      .eq("status", "pending"),
    supabase
      .from("quiz_sessions")
      .select("id, subtopic_id")
      .eq("user_id", userId)
      .eq("source", "mcat"),
    supabase
      .from("users")
      .select("target_score")
      .eq("id", userId)
      .limit(1)
      .maybeSingle(),
  ]);

  type ScheduleInfo = { day_of_week: string; start_time: string; end_time?: string };

  const upcomingSessions = (upcomingSessionsRes.data ?? []).map((s) => {
    const sched = s.schedules as ScheduleInfo | null;
    return {
      id: s.id,
      scheduledDate: s.scheduled_date,
      status: s.status,
      dayOfWeek: sched?.day_of_week ?? null,
      startTime: sched?.start_time ?? null,
      endTime: sched?.end_time ?? null,
    };
  });

  const sessionHistory = (allSessionsRes.data ?? []).map((s) => {
    const sched = s.schedules as Pick<ScheduleInfo, "day_of_week" | "start_time"> | null;
    return {
      id: s.id,
      scheduledDate: s.scheduled_date,
      status: s.status,
      dayOfWeek: sched?.day_of_week ?? null,
      startTime: sched?.start_time ?? null,
    };
  });

  type LessonInfo = { title: string; estimated_duration_minutes: number };
  const queueItems = (queueRes.data ?? []).map((q) => {
    const lesson = q.lessons as LessonInfo | null;
    return {
      id: q.id,
      lessonId: q.lesson_id,
      status: q.status,
      progressPct: q.progress_pct,
      lessonTitle: lesson?.title ?? null,
      estimatedDuration: lesson?.estimated_duration_minutes ?? null,
    };
  });

  // Completion stats
  const completedSessions = (allStatusSessionsRes.data ?? []).filter((s) => s.status === "completed").length;
  const totalSessions = (allStatusSessionsRes.data ?? []).length;

  // Streak from quest history
  const questHistory = questHistoryRes.data ?? [];
  let streak = 0;
  if (questHistory.length > 0) {
    const todayDate = new Date(today);
    const mostRecent = new Date(questHistory[0].quest_date);
    const daysSinceLast = Math.floor(
      (todayDate.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceLast <= 1) {
      streak = 1;
      for (let i = 1; i < questHistory.length; i++) {
        const curr = new Date(questHistory[i].quest_date);
        const prev = new Date(questHistory[i - 1].quest_date);
        const diffDays = Math.round(
          (prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays === 1) {
          streak++;
        } else {
          break;
        }
      }
    }
  }

  // Scores
  const totalScore = (allScoresRes.data ?? []).reduce((sum, s) => sum + s.score, 0);
  const weeklyDelta = (weeklyScoresRes.data ?? []).reduce((sum, s) => sum + s.score, 0);

  const pendingLessons = queueItems.filter((q) => q.status !== "completed");
  const completedLessons = queueItems.filter((q) => q.status === "completed");

  // Topics with subtopic counts
  const subtopicsByTopic: Record<string, number> = {};
  for (const st of subtopicsRes.data ?? []) {
    subtopicsByTopic[st.topic_id] = (subtopicsByTopic[st.topic_id] ?? 0) + 1;
  }

  const topicRows = (topicsRes.data ?? []).map((t) => ({
    slug: t.slug,
    name: t.name,
    subtopicCount: subtopicsByTopic[t.id] ?? 0,
  }));

  // Weekly streak days — derived from already-fetched questHistory (no extra DB query needed)
  const completedDates = new Set(
    questHistory
      .filter((q) => q.quest_date >= startOfWeekStr && q.quest_date <= today)
      .map((q) => q.quest_date)
  );

  // Build a set of scheduled day names (e.g. "sunday", "monday") for this user
  const scheduledDayNames = new Set(
    (allScheduledDaysRes.data ?? []).map((s: { day_of_week: string }) => s.day_of_week)
  );

  const weeklyStreakDays = DAY_ABBREVS.map((abbrev, idx) => {
    const d = new Date(startOfWeekUTC);
    d.setUTCDate(startOfWeekUTC.getUTCDate() + idx);
    const dateStr = d.toISOString().split("T")[0];
    const completed = completedDates.has(dateStr);
    const dayName = DAY_NAMES[idx];
    const isScheduledDay = scheduledDayNames.has(dayName);
    // Only mark as missed (red) if it was a scheduled study day AND not completed
    const isPast = dateStr < today && !completed && isScheduledDay;
    return { day: abbrev, completed, isPast };
  });

  // Battle zones: group individual topic slugs into the 4 MCAT sections
  const TOPIC_TO_MCAT_SECTION: Record<string, { key: string; name: string; slug: string }> = {
    // C/P — Chemical and Physical Foundations
    "general-chemistry":  { key: "cp",   name: "C/P",  slug: "chem-physics" },
    "organic-chemistry":  { key: "cp",   name: "C/P",  slug: "chem-physics" },
    "physics":            { key: "cp",   name: "C/P",  slug: "chem-physics" },
    // B/B — Biological and Biochemical Foundations
    "cell-biology":       { key: "bb",   name: "B/B",  slug: "bio-biochem" },
    "molecular-biology":  { key: "bb",   name: "B/B",  slug: "bio-biochem" },
    "genetics":           { key: "bb",   name: "B/B",  slug: "bio-biochem" },
    "biochemistry":       { key: "bb",   name: "B/B",  slug: "bio-biochem" },
    // P/S — Psychological, Social, and Biological Foundations
    "psychology":         { key: "ps",   name: "P/S",  slug: "psych-soc" },
    "sociology":          { key: "ps",   name: "P/S",  slug: "psych-soc" },
    "social-sciences":    { key: "ps",   name: "P/S",  slug: "psych-soc" },
    // CARS — Critical Analysis and Reasoning
    "humanities":         { key: "cars", name: "CARS", slug: "cars" },
  };

  let battleZones: { name: string; slug: string; done: number }[] = [];

  const userSessions = userSessionsRes.data ?? [];

  if (userSessions.length > 0) {
    const sessionIds = userSessions.map((s) => s.id);
    const subtopicIdsBySession: Record<string, string> = {};
    for (const s of userSessions) {
      if (s.subtopic_id) subtopicIdsBySession[s.id] = s.subtopic_id;
    }

    // Reuse already-fetched subtopics — no extra DB query
    const subtopicToTopicId: Record<string, string> = {};
    for (const st of subtopicsRes.data ?? []) {
      subtopicToTopicId[st.id] = st.topic_id;
    }

    // Build topicId → slug map from already-fetched topics
    const topicSlugById: Record<string, string> = {};
    for (const t of topicsRes.data ?? []) {
      topicSlugById[t.id] = t.slug;
    }

    const answersRes = await supabase
      .from("quiz_answers")
      .select("session_id")
      .in("session_id", sessionIds)
      .eq("is_correct", true);

    // Sum correct answers per MCAT section key
    const correctBySection: Record<string, number> = { cp: 0, bb: 0, ps: 0, cars: 0 };

    for (const ans of answersRes.data ?? []) {
      const subtopicId = subtopicIdsBySession[ans.session_id];
      if (!subtopicId) continue;
      const topicId = subtopicToTopicId[subtopicId];
      if (!topicId) continue;
      const topicSlug = topicSlugById[topicId];
      if (!topicSlug) continue;
      const section = TOPIC_TO_MCAT_SECTION[topicSlug];
      if (!section) continue;
      correctBySection[section.key] = (correctBySection[section.key] ?? 0) + 1;
    }

    // Only include sections that have at least 1 correct answer
    const SECTION_ORDER = [
      { key: "cp",   name: "C/P",  slug: "chem-physics" },
      { key: "cars", name: "CARS", slug: "cars" },
      { key: "bb",   name: "B/B",  slug: "bio-biochem" },
      { key: "ps",   name: "P/S",  slug: "psych-soc" },
    ];

    battleZones = SECTION_ORDER
      .filter((s) => correctBySection[s.key] > 0)
      .map((s) => ({
        name: s.name,
        slug: s.slug,
        done: correctBySection[s.key],
      }));
  }


  // Today's study time and target score
  const todayStudyTime = todayScheduleRes.data?.start_time ?? null;
  const targetScore = userRecordRes.data?.target_score ?? null;

  // Pending friend requests (incoming)
  type PendingUserInfo = { display_name: string | null; avatar_url: string | null };
  const pendingRequests = (pendingRequestsRes.data ?? []).map((r) => {
    const info = r.users as PendingUserInfo | null;
    return {
      requesterId: r.user_id,
      displayName: info?.display_name ?? null,
      avatarUrl: info?.avatar_url ?? null,
    };
  });

  // Friends scores
  type FriendUserInfo = { display_name: string | null; avatar_url: string | null };
  const friendRows = friendRowsRes.data ?? [];
  const friendIds = friendRows.map((f) => f.friend_user_id);
  let friendsScores: {
    id: string;
    displayName: string | null;
    avatarUrl: string | null;
    totalScore: number;
    weeklyDelta: number;
  }[] = [];

  if (friendIds.length > 0) {
    const friendUsersRes = await supabase
      .from("users")
      .select("id, current_composite")
      .in("id", friendIds);

    const compositeMap: Record<string, number> = {};
    for (const r of friendUsersRes.data ?? []) {
      compositeMap[r.id] = r.current_composite ?? 0;
    }

    friendsScores = friendRows.map((f) => {
      const userInfo = f.users as FriendUserInfo | null;
      return {
        id: f.friend_user_id,
        displayName: userInfo?.display_name ?? null,
        avatarUrl: userInfo?.avatar_url ?? null,
        totalScore: compositeMap[f.friend_user_id] ?? 0,
        weeklyDelta: 0,
      };
    });
  }

  return {
    upcomingSessions,
    queueItems: pendingLessons.slice(0, 3),
    totalQueueCount: pendingLessons.length,
    completedLessonCount: completedLessons.length,
    completedSessions,
    totalSessions,
    streak,
    totalScore,
    weeklyDelta,
    topics: topicRows,
    weeklyStreakDays,
    battleZones,
    todayStudyTime,
    targetScore,
    friendsScores,
    pendingRequests,
  };
}
