import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getTopicWithSubject, getSubtopicsForTopic, getMcatProblemCountForSubtopic } from "@/lib/db/queries/admin";

export async function GET(_req: Request, { params }: { params: Promise<{ topicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { topicId } = await params;

  const [topic, subtopics] = await Promise.all([
    getTopicWithSubject(topicId),
    getSubtopicsForTopic(topicId),
  ]);

  if (!topic) return NextResponse.json({ error: "Topic not found" }, { status: 404 });

  const expected = topic.subject === "cars" ? 48 : 70;

  const subtopicsWithCount = await Promise.all(
    subtopics.map(async (s) => {
      const count = await getMcatProblemCountForSubtopic(s.id);

      return {
        name: s.name,
        descriptionDone: !!s.description,
        problems: count,
        expected,
      };
    })
  );

  const complete = subtopicsWithCount.length > 0 && subtopicsWithCount.every((s) => s.problems >= s.expected);

  return NextResponse.json({ complete, subtopics: subtopicsWithCount });
}
