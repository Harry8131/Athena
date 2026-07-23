import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getTopicBySlug, getSubtopicBySlug, getMcatProblemsForSubtopic } from "@/lib/db/queries/learning";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ topicSlug: string; subtopicSlug: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { topicSlug, subtopicSlug } = await params;

  const topic = await getTopicBySlug(topicSlug);

  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  const subtopic = await getSubtopicBySlug(topic.id, subtopicSlug);

  if (!subtopic) {
    return NextResponse.json({ error: "Subtopic not found" }, { status: 404 });
  }

  const problemsData = await getMcatProblemsForSubtopic(subtopic.id);

  const problems = problemsData.map((p) => ({
    id: p.id,
    orderIndex: p.order_index,
    difficulty: p.difficulty,
    difficultyLevel: p.difficulty_level,
    questionText: p.question_text,
    options: p.options,
    correctOption: p.correct_option,
    explanation: p.explanation,
    solutionSteps: p.solution_steps,
    hint: p.hint,
    detailedHint: p.detailed_hint ?? undefined,
    timeRecommendationSeconds: p.time_recommendation_seconds,
  }));

  return NextResponse.json({
    topic: { slug: topic.slug, name: topic.name, subject: topic.subject as string ?? "math" },
    subtopic: {
      id: subtopic.id,
      slug: subtopic.slug,
      name: subtopic.name,
      description: subtopic.description,
      difficulty: subtopic.difficulty,
      estimatedMinutes: subtopic.estimated_minutes,
      learningObjectives: subtopic.learning_objectives,
      keyFormulas: subtopic.key_formulas,
      commonMistakes: subtopic.common_mistakes,
      tipsAndTricks: subtopic.tips_and_tricks,
      conceptualOverview: subtopic.conceptual_overview,
    },
    problems,
  });
}
