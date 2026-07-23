"use client";

import { useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuestContext } from "./quest-context";
import { QuizTutorFab } from "@/components/quiz/quiz-tutor-fab";

export function QuestTutorPageContent() {
  const router = useRouter();
  const params = useParams<{ problemNumber: string }>();
  const problemNumFromUrl = Math.max(1, parseInt(params.problemNumber, 10) || 1);
  const ctx = useQuestContext();

  // Sync quiz state to URL param on mount
  const syncedRef = useRef(false);
  useEffect(() => {
    if (syncedRef.current) return;
    syncedRef.current = true;
    const targetIndex = problemNumFromUrl - 1;
    if (targetIndex !== ctx.currentIndex && targetIndex >= 0 && targetIndex < ctx.problems.length) {
      ctx.goTo(targetIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentProblem = ctx.problems[ctx.currentIndex];
  const questionPhase = currentProblem ? ctx.getQuestionPhase(currentProblem.id) : "question";
  const problemNum = ctx.currentIndex + 1;

  // Navigate away when the problem is locked (correct answer given via tutor)
  useEffect(() => {
    if (currentProblem && ctx.lockedIds.has(currentProblem.id)) {
      const nextNum = Math.min(ctx.currentIndex + 2, ctx.problems.length);
      setTimeout(() => {
        router.push(`/quest/${nextNum}`);
      }, 1200);
    }
  }, [ctx.lockedIds, currentProblem, ctx.currentIndex, ctx.problems.length, router]);

  if (!currentProblem) {
    router.push(`/quest/${problemNum}`);
    return null;
  }

  // Convert quest problem to quiz Problem shape
  const asProblem = {
    id: currentProblem.id,
    orderIndex: currentProblem.orderIndex,
    difficulty: `Level ${currentProblem.difficultyLevel}`,
    questionText: currentProblem.questionText,
    options: currentProblem.options,
    correctOption: currentProblem.correctOption,
    explanation: currentProblem.explanation,
    solutionSteps: currentProblem.solutionSteps.map((s) => ({
      step: s.step,
      instruction: s.instruction,
      math: s.math ?? "",
    })),
    hint: currentProblem.hint,
    detailedHint: currentProblem.detailedHint,
    timeRecommendationSeconds: 90,
  };

  return (
    <div className="fixed inset-0 z-50 onboarding-quiz-page">
      <style dangerouslySetInnerHTML={{ __html: `
        .onboarding-quiz-page {
          background: var(--background) !important;
        }

        /* ── Tutor Overlay root ── */
        .onboarding-quiz-page .fixed.inset-0.z-\\[60\\] {
          background: transparent !important;
        }

        /* ── Top toolbar (no-whiteboard state: close button bar) ── */
        .onboarding-quiz-page .fixed.inset-0.z-\\[60\\] > div.relative.z-\\[63\\] > div {
          background: var(--card) !important;
          border-bottom-color: var(--border) !important;
        }
        .onboarding-quiz-page .fixed.inset-0.z-\\[60\\] > div.relative.z-\\[63\\] button {
          color: var(--foreground) !important;
        }
        .onboarding-quiz-page .fixed.inset-0.z-\\[60\\] > div.relative.z-\\[63\\] button:hover {
          background-color: rgba(104, 178, 152, 0.10) !important;
          color: var(--athena-green) !important;
        }

        /* ── Floating question card (TutorQuestionCard) ── */
        .onboarding-quiz-page .fixed.top-20.left-6 > div > div {
          background: var(--card) !important;
          border: 1.5px solid var(--border) !important;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important;
        }
        /* Card header text */
        .onboarding-quiz-page .fixed.top-20.left-6 .flex.items-center.gap-2.text-sm {
          color: var(--foreground) !important;
        }
        /* Question number badge */
        .onboarding-quiz-page .fixed.top-20.left-6 span.bg-primary {
          background-color: var(--athena-blue) !important;
          color: #ffffff !important;
        }
        /* Question text */
        .onboarding-quiz-page .fixed.top-20.left-6 .px-4.pb-3 {
          color: var(--foreground) !important;
        }
        .onboarding-quiz-page .fixed.top-20.left-6 .px-4.pb-3 * {
          color: var(--foreground) !important;
        }
        /* Option buttons default */
        .onboarding-quiz-page .fixed.top-20.left-6 button.w-full {
          background-color: var(--muted) !important;
          color: var(--foreground) !important;
        }
        .onboarding-quiz-page .fixed.top-20.left-6 button.w-full * {
          color: var(--foreground) !important;
        }
        .onboarding-quiz-page .fixed.top-20.left-6 button.w-full:hover:not(:disabled) {
          background-color: rgba(104,178,152,0.10) !important;
        }
        /* Option letter badge */
        .onboarding-quiz-page .fixed.top-20.left-6 span.bg-muted {
          background-color: var(--muted) !important;
          color: var(--foreground) !important;
        }
        /* Selected option */
        .onboarding-quiz-page .fixed.top-20.left-6 button.ring-1 {
          background-color: rgba(59,130,246,0.10) !important;
        }
        /* Collapsed pill button */
        .onboarding-quiz-page .fixed.top-20.left-6 button.rounded-full.bg-primary {
          background-color: var(--athena-blue) !important;
          color: #ffffff !important;
        }

        /* ── Bottom chat bar ── */
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 > div {
          background: var(--card) !important;
          border-top-color: var(--border) !important;
        }

        /* Chat bar latest message subtitle */
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 .px-4.pt-2.pb-1 {
          border-bottom: 1px solid var(--border) !important;
        }
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 .px-4.pt-2.pb-1 .text-muted-foreground {
          color: var(--muted-foreground) !important;
        }
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 .px-4.pt-2.pb-1 svg {
          color: var(--athena-green) !important;
        }

        /* Chat input textarea */
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 textarea {
          background-color: var(--muted) !important;
          color: var(--foreground) !important;
          border: 1px solid var(--border) !important;
          border-radius: 0.75rem !important;
        }
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 textarea::placeholder {
          color: var(--muted-foreground) !important;
        }
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 textarea:focus {
          border-color: rgba(104,178,152,0.55) !important;
          outline: none !important;
          box-shadow: 0 0 0 3px rgba(104,178,152,0.10) !important;
        }

        /* Chat bar icon buttons */
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 button[type="button"],
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 button[type="submit"] {
          color: var(--muted-foreground) !important;
        }
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 button:hover:not(:disabled) {
          background-color: rgba(104,178,152,0.10) !important;
          color: var(--athena-green) !important;
        }
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 button:disabled {
          color: var(--muted-foreground) !important;
          opacity: 0.5 !important;
        }

        /* ── Expandable message history panel ── */
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 .overflow-hidden > div {
          background: var(--card) !important;
          border-top-color: var(--border) !important;
        }
        /* Empty state text */
        .onboarding-quiz-page .fixed.bottom-0.inset-x-0 .overflow-hidden p.text-xs {
          color: var(--muted-foreground) !important;
        }

        /* ── Athena "thinking" label ── */
        .onboarding-quiz-page span.italic {
          color: var(--muted-foreground) !important;
        }
        /* ── Athena sparkle icon color ── */
        .onboarding-quiz-page .text-athena-amber {
          color: var(--athena-green) !important;
        }

        /* ── Voice mode status text ── */
        .onboarding-quiz-page .flex.flex-1.items-center .text-muted-foreground {
          color: var(--muted-foreground) !important;
        }
        .onboarding-quiz-page .flex.flex-1.items-center button span {
          color: var(--muted-foreground) !important;
        }

        /* ── Top accent line ── */
        .onboarding-quiz-page-tutor-accent {
          height: 3px;
          width: 100%;
          background: linear-gradient(to right, var(--athena-blue), var(--athena-green), var(--athena-blue));
          position: absolute;
          top: 0;
          left: 0;
          z-index: 70;
        }
      `}} />
      <div className="onboarding-quiz-page-tutor-accent" />
      <QuizTutorFab
        key={`${currentProblem.id}-tutor`}
        topicName={currentProblem.topicName}
        subtopicName={currentProblem.subtopicName}
        currentProblem={asProblem}
        questionNumber={problemNum}
        studentAnswer={ctx.answers.get(currentProblem.id)}
        feedbackState={ctx.feedbackMap.get(currentProblem.id)}
        defaultOpen={true}
        autoOpen={questionPhase === "tutor"}
        autoMessage="The student got this question wrong three times. Please explain this concept step by step."
        onSelectAnswer={(i) => ctx.handleSelectAnswer(currentProblem.id, i)}
        onClose={() => router.push(`/quest/${problemNum}`)}
      />
    </div>
  );
}
