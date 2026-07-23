import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getTopicForGenerate, getSubtopicNamesForTopic } from "@/lib/db/queries/admin";

export const maxDuration = 300;

const AGENT_URL = process.env.AGENT_SERVICE_URL || "http://localhost:8080";

export async function POST(_req: Request, { params }: { params: Promise<{ topicId: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { topicId } = await params;

  const [topic, subtopicNames] = await Promise.all([
    getTopicForGenerate(topicId),
    getSubtopicNamesForTopic(topicId),
  ]);

  if (!topic) return NextResponse.json({ error: "Topic not found" }, { status: 404 });

  if (subtopicNames.length === 0) {
    return NextResponse.json({ error: "Add subtopics first before generating content" }, { status: 400 });
  }

  const agentRes = await fetch(`${AGENT_URL}/generate-topic`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      topic_id: topicId,
      topic_name: topic.name,
      subject: topic.subject,
      icon: topic.icon || "📚",
      order_index: topic.order_index || 0,
      color_scheme: topic.color_scheme || "blue",
      subtopic_names: subtopicNames,
    }),
  });

  if (!agentRes.ok) {
    const err = await agentRes.text();
    return NextResponse.json({ error: `Agent error: ${err}` }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
