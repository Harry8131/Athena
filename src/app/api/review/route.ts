import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { NextResponse } from "next/server";
import {
  getCompletedQuestsSince,
  getWrongQuestProblems,
  getUserSkillsWithAttempts,
  getAllSubtopicsWithTopicId,
  getAllTopicsOrdered,
} from "@/lib/db/queries/review";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const userId = user.id;

  // Wrong answers from daily quests (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoff = thirtyDaysAgo.toISOString().split("T")[0];

  const recentQuests = await getCompletedQuestsSince(userId, cutoff);

  const questIds = recentQuests.map((q) => q.id);
  const questDateMap: Record<string, string> = {};
  for (const q of recentQuests) questDateMap[q.id] = q.quest_date;

  let wrongAnswers: any[] = [];

  if (questIds.length > 0) {
    const wrongProblems = await getWrongQuestProblems(questIds, 50);

    wrongAnswers = wrongProblems.map((row: any) => {
      const problem = row.problems as any;
      const subtopic = row.subtopics as any;
      const topic = subtopic?.topics as any;
      const passage = problem?.passages as any;
      return {
        id: row.id,
        questDate: questDateMap[row.quest_id] ?? "",
        questionText: problem?.question_text ?? "",
        options: problem?.options ?? [],
        correctOption: problem?.correct_option ?? 0,
        selectedOption: row.selected_option,
        explanation: problem?.explanation ?? "",
        passageText: passage?.passage_text ?? null,
        difficultyLevel: row.difficulty_level,
        wrongAttempts: row.wrong_attempt_count ?? 0,
        subtopicName: subtopic?.name ?? "",
        topicName: topic?.name ?? "",
        subtopicSlug: subtopic?.slug ?? null,
        topicSlug: topic?.slug ?? null,
      };
    });
  }

  // Weakness analysis from subsection_skills
  const skills = await getUserSkillsWithAttempts(userId);
  const subtopics = await getAllSubtopicsWithTopicId();
  const topics = await getAllTopicsOrdered();

  const subtopicMap: Record<string, { topic_id: string; name: string }> = {};
  for (const st of subtopics) subtopicMap[st.id] = { topic_id: st.topic_id, name: st.name };

  const topicMap: Record<string, { name: string; slug: string; subject: string }> = {};
  for (const t of topics) topicMap[t.id] = { name: t.name, slug: t.slug, subject: t.subject ?? "" };

  // Group skills by topic, find weak ones
  const topicStats: Record<string, { name: string; slug: string; total: number; correct: number }> = {};
  for (const skill of skills) {
    const subtopic = subtopicMap[skill.subtopic_id];
    if (!subtopic) continue;
    const topic = topicMap[subtopic.topic_id];
    if (!topic) continue;
    if (!topicStats[topic.slug]) topicStats[topic.slug] = { name: topic.name, slug: topic.slug, total: 0, correct: 0 };
    topicStats[topic.slug].total += skill.total_attempts;
    topicStats[topic.slug].correct += skill.correct_attempts;
  }

  const weakTopics = Object.values(topicStats)
    .map((t) => ({ ...t, accuracy: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0 }))
    .filter((t) => t.total >= 3 && t.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 6);

  // Section accuracy from skills (using topic.subject: cp/cars/bb/ps)
  const sectionLabels: Record<string, string> = {
    cp: "C/P",
    cars: "CARS",
    bb: "B/B",
    ps: "P/S",
  };

  const sectionStats: Record<string, { total: number; correct: number }> = {};
  for (const skill of skills) {
    const subtopic = subtopicMap[skill.subtopic_id];
    if (!subtopic) continue;
    const topic = topicMap[subtopic.topic_id];
    if (!topic) continue;
    const section = topic.subject;
    if (!section || !sectionLabels[section]) continue;
    if (!sectionStats[section]) sectionStats[section] = { total: 0, correct: 0 };
    sectionStats[section].total += skill.total_attempts;
    sectionStats[section].correct += skill.correct_attempts;
  }

  const sectionAccuracy = Object.entries(sectionStats).map(([subject, stats]) => ({
    section: sectionLabels[subject],
    accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    total: stats.total,
  }));

  return NextResponse.json({ wrongAnswers, weakTopics, sectionAccuracy });
}
