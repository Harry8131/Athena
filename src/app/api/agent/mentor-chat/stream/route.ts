import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getProgressData } from "@/lib/db/queries/progress";

const AGENT_URL = process.env.AGENT_SERVICE_URL || "http://localhost:8080";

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
  const { question, history } = body as {
    question: string;
    history?: { role: string; content: string }[];
  };

  if (!question) {
    return NextResponse.json(
      { error: "Question is required" },
      { status: 400 }
    );
  }

  try {
    const progress = await getProgressData(user.id);

    const weakTopics = progress.topicMastery
      .filter((t: any) => t.totalAttempts >= 5 && t.accuracy < 70)
      .map((t: any) => ({ name: t.name, accuracy: t.accuracy }));

    const strongTopics = progress.topicMastery
      .filter((t: any) => t.totalAttempts >= 5 && t.accuracy >= 85)
      .map((t: any) => ({ name: t.name, accuracy: t.accuracy }));

    const studentContext = {
      display_name: user.displayName,
      target_score: user.targetScore,
      current_composite: progress.currentScores.composite,
      section_scores: {
        cp: progress.currentScores.cp,
        cars: progress.currentScores.cars,
        bb: progress.currentScores.bb,
        ps: progress.currentScores.ps,
      },
      overall_accuracy: progress.overallStats.accuracy,
      total_questions_attempted: progress.overallStats.totalQuestQuestions,
      streak: progress.overallStats.streak,
      weak_topics: weakTopics,
      strong_topics: strongTopics,
    };

    const res = await fetch(`${AGENT_URL}/mentor-chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        history: history ?? [],
        student_context: studentContext,
      }),
      signal: AbortSignal.timeout(120_000),
    });

    if (!res.ok || !res.body) {
      const errorBody = await res.text().catch(() => "no body");
      console.error(
        `[agent/mentor-chat/stream] Agent returned ${res.status}:`,
        errorBody
      );
      throw new Error(`Agent service returned ${res.status}: ${errorBody}`);
    }

    return new Response(res.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("[agent/mentor-chat/stream] Error:", err);
    return NextResponse.json(
      { error: "Mentor is currently unavailable. Please try again later." },
      { status: 503 }
    );
  }
}
