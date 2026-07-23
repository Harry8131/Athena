import { supabase } from "@/lib/supabase/client";
import { localDate } from "./profile";

export async function getProgressData(userId: string, timezone?: string | null) {
  const tz = timezone ?? "UTC";
  // User's own local calendar date (matches profile.ts) — not the server's
  // UTC date, so "today" agrees with /dashboard and /profile instead of
  // drifting a day apart near midnight.
  const today = localDate(tz);

  // Fetch all data in parallel
  const [userRes, scoreHistoryRes, questsRes, skillsRes, subtopicsRes, topicsRes, missedSessionsRes] = await Promise.all([
    (supabase as any).from("users").select("current_cp, current_cars, current_bb, current_ps, current_composite, start_composite, target_score").eq("id", userId).single(),
    (supabase as any).from("score_history").select("quest_date, cp_score, cars_score, bb_score, ps_score, composite").eq("user_id", userId).order("quest_date", { ascending: true }),
    (supabase as any).from("daily_quests").select("quest_date, status, correct_count, total_questions").eq("user_id", userId).order("quest_date", { ascending: false }),
    (supabase as any).from("subsection_skills").select("subtopic_id, level, total_attempts, correct_attempts, last_seen_at").eq("user_id", userId),
    (supabase as any).from("subtopics").select("id, topic_id, name"),
    (supabase as any).from("topics").select("id, name, slug, order_index").order("order_index", { ascending: true }),
    // Tarika 1: fetch sessions marked "missed" by the cron — reliable source for missed days
    (supabase as any).from("sessions").select("scheduled_date").eq("user_id", userId).eq("status", "missed"),
  ]);

  const user = userRes.data ?? {};
  const scoreHistory = scoreHistoryRes.data ?? [];
  const quests = questsRes.data ?? [];
  const skills = skillsRes.data ?? [];
  const subtopics = subtopicsRes.data ?? [];
  const topics = topicsRes.data ?? [];
  const missedSessions = missedSessionsRes.data ?? [];

  // Build lookup maps
  const subtopicMap: Record<string, { topic_id: string; name: string }> = {};
  for (const st of subtopics) subtopicMap[st.id] = { topic_id: st.topic_id, name: st.name };

  const topicMap: Record<string, { name: string; slug: string }> = {};
  for (const t of topics) topicMap[t.id] = { name: t.name, slug: t.slug };

  // Current MCAT scores
  const currentScores = {
    composite: user.current_composite ?? null,
    cp: user.current_cp ?? null,
    cars: user.current_cars ?? null,
    bb: user.current_bb ?? null,
    ps: user.current_ps ?? null,
    startComposite: user.start_composite ?? null,
    targetScore: user.target_score ?? null,
  };

  // Score history for chart (composite over time)
  const compositeHistory = scoreHistory.map((s: any) => ({
    date: s.quest_date,
    composite: s.composite,
    cp: s.cp_score,
    cars: s.cars_score,
    bb: s.bb_score,
    ps: s.ps_score,
  }));

  // Quest calendar heatmap (last 90 days)
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const cutoff = ninetyDaysAgo.toISOString().split("T")[0];

  const completedDates = new Set(
    quests.filter((q: any) => q.status === "completed").map((q: any) => q.quest_date)
  );
  // Tarika 1: use sessions table for missed dates — the cron (mark-missed) already
  // marks past unfinished scheduled sessions as "missed", so this is reliable.
  // Priority: completed (from daily_quests) > missed (from sessions) > none
  const missedDates = new Set(
    missedSessions
      .filter((s: any) => !completedDates.has(s.scheduled_date))
      .map((s: any) => s.scheduled_date)
  );

  // Generate last 90 days calendar
  const calendarDays: { date: string; status: "completed" | "missed" | "none" | "future" }[] = [];
  for (let i = 89; i >= 0; i--) {
    const dateStr = localDate(tz, new Date(Date.now() - i * 86400000));
    if (dateStr > today) {
      calendarDays.push({ date: dateStr, status: "future" });
    } else if (completedDates.has(dateStr)) {
      calendarDays.push({ date: dateStr, status: "completed" });
    } else if (missedDates.has(dateStr)) {
      calendarDays.push({ date: dateStr, status: "missed" });
    } else {
      calendarDays.push({ date: dateStr, status: "none" });
    }
  }

  // Overall quest stats
  const completedQuests = quests.filter((q: any) => q.status === "completed");
  const totalCorrect = completedQuests.reduce((sum: number, q: any) => sum + (q.correct_count ?? 0), 0);
  const totalQuestQuestions = completedQuests.reduce((sum: number, q: any) => sum + (q.total_questions ?? 0), 0);

  // Streak
  let streak = 0;
  if (completedQuests.length > 0) {
    const todayDate = new Date(today);
    const mostRecent = new Date(completedQuests[0].quest_date);
    const daysSinceLast = Math.floor((todayDate.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceLast <= 1) {
      streak = 1;
      for (let i = 1; i < completedQuests.length; i++) {
        const curr = new Date(completedQuests[i].quest_date);
        const prev = new Date(completedQuests[i - 1].quest_date);
        const diffDays = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) streak++;
        else break;
      }
    }
  }

  // Skill mastery per topic (group subsection_skills by topic)
  const topicSkillMap: Record<string, { total: number; correct: number; level: number; count: number }> = {};
  for (const skill of skills) {
    const subtopic = subtopicMap[skill.subtopic_id];
    if (!subtopic) continue;
    const topic = topicMap[subtopic.topic_id];
    if (!topic) continue;
    const slug = topic.slug;
    if (!topicSkillMap[slug]) topicSkillMap[slug] = { total: 0, correct: 0, level: 0, count: 0 };
    topicSkillMap[slug].total += skill.total_attempts ?? 0;
    topicSkillMap[slug].correct += skill.correct_attempts ?? 0;
    topicSkillMap[slug].level += skill.level ?? 1;
    topicSkillMap[slug].count += 1;
  }

  const topicMastery = topics.map((t: any) => {
    const stats = topicSkillMap[t.slug];
    const accuracy = stats && stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const avgLevel = stats && stats.count > 0 ? Math.round(stats.level / stats.count) : 0;
    return {
      name: t.name,
      slug: t.slug,
      attempted: stats ? stats.total > 0 : false,
      accuracy,
      avgLevel,
      totalAttempts: stats?.total ?? 0,
    };
  });

  return {
    currentScores,
    compositeHistory,
    calendarDays,
    overallStats: {
      questsCompleted: completedQuests.length,
      totalQuestQuestions,
      totalCorrect,
      accuracy: totalQuestQuestions > 0 ? Math.round((totalCorrect / totalQuestQuestions) * 100) : 0,
      streak,
    },
    topicMastery,
  };
}
