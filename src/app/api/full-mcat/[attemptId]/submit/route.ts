import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/queries/users";
import {
  getAttemptOwnership,
  getAttemptAnswersForScoring,
  completeAttempt,
  updateUserCompositeIfBest,
} from "@/lib/db/queries/full-mcat";
import { MCAT_SECTIONS, scaleMcatScore } from "@/lib/mcat-sections";
import { NextResponse } from "next/server";

export async function POST(req: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getUserByClerkId(clerkId);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const { attemptId } = await params;
  const { timeElapsed } = await req.json();

  const attempt = await getAttemptOwnership(attemptId, user.id);

  if (!attempt) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Calculate scores per section
  const answers = await getAttemptAnswersForScoring(attemptId);

  const sectionCorrect: Record<string, number> = { cp: 0, cars: 0, bb: 0, ps: 0 };
  const sectionTotal: Record<string, number> = { cp: 0, cars: 0, bb: 0, ps: 0 };

  for (const a of answers) {
    sectionTotal[a.section] = (sectionTotal[a.section] ?? 0) + 1;
    if (a.is_correct) sectionCorrect[a.section] = (sectionCorrect[a.section] ?? 0) + 1;
  }

  const cpScore = scaleMcatScore(sectionCorrect.cp, MCAT_SECTIONS.cp.questions);
  const carsScore = scaleMcatScore(sectionCorrect.cars, MCAT_SECTIONS.cars.questions);
  const bbScore = scaleMcatScore(sectionCorrect.bb, MCAT_SECTIONS.bb.questions);
  const psScore = scaleMcatScore(sectionCorrect.ps, MCAT_SECTIONS.ps.questions);
  const totalScore = cpScore + carsScore + bbScore + psScore;

  await completeAttempt(attemptId, {
    cpScore,
    carsScore,
    bbScore,
    psScore,
    totalScore,
    cpCorrect: sectionCorrect.cp,
    carsCorrect: sectionCorrect.cars,
    bbCorrect: sectionCorrect.bb,
    psCorrect: sectionCorrect.ps,
    totalTimeSeconds: timeElapsed ?? 0,
  });

  // Update user's current composite if this is their best score (or first attempt where it is NULL)
  await updateUserCompositeIfBest(user.id, totalScore);

  return NextResponse.json({ totalScore, cpScore, carsScore, bbScore, psScore });
}
