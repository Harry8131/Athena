import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllTopicsWithSubtopics, createTopic, createPlaceholderSubtopics } from "@/lib/db/queries/admin";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await getAllTopicsWithSubtopics();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ topics: data });
}

export async function POST(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const allowed = ["name", "slug", "subject", "icon", "order_index", "color_scheme", "overview"];
  const insert: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body && body[key] !== "") insert[key] = body[key];
  }
  if (!insert.name || !insert.slug) return NextResponse.json({ error: "name and slug are required" }, { status: 400 });

  // Defaults for NOT NULL columns not in the form (content populated via content workflow later)
  if (!insert.overview) insert.overview = "";
  if (!insert.estimated_total_minutes) insert.estimated_total_minutes = 0;
  if (!insert.learning_objectives) insert.learning_objectives = [];
  if (!insert.key_concepts) insert.key_concepts = [];
  if (!insert.prerequisites) insert.prerequisites = [];
  if (!insert.pro_tips) insert.pro_tips = [];
  if (!insert.sat_relevance) insert.sat_relevance = { percentageOfTest: 0, description: "" };
  if (!insert.difficulty_distribution) insert.difficulty_distribution = { easy: 0, medium: 0, hard: 0 };

  const { data, error } = await createTopic(insert);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Create placeholder subtopics if provided
  const subtopicNames: string[] = (body.subtopicNames ?? []).filter((n: string) => n.trim());
  if (subtopicNames.length > 0 && data?.id) {
    const placeholders = subtopicNames.map((name: string, i: number) => ({
      topic_id: data.id,
      name: name.trim(),
      slug: name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      order_index: i,
      description: "",
      learning_objectives: [],
      key_formulas: [],
      common_mistakes: [],
      tips_and_tricks: [],
      difficulty: "medium",
      estimated_minutes: 0,
      prerequisite_subtopic_slugs: [],
      conceptual_overview: {},
    }));
    await createPlaceholderSubtopics(placeholders);
  }

  return NextResponse.json({ topic: data });
}
