"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useQuestContext } from "./quest-context";
import { Toolbar } from "@/components/quiz/toolbar";
import { SegmentProgressBar } from "@/components/quiz/segment-progress-bar";
import { QuestionPanel } from "@/components/quiz/question-panel";
import { AnswerPanel } from "@/components/quiz/answer-panel";
import { BottomBar } from "@/components/quiz/bottom-bar";
import { Calculator } from "@/components/quiz/calculator";
import { StuckModal } from "@/components/quiz/stuck-modal";
import { QuestResultsScreen } from "./quest-results-screen";
import { MathContent } from "@/components/quiz/math-content";

export function QuestProblemPageContent() {
  const router = useRouter();
  const params = useParams<{ problemNumber: string }>();
  const problemNum = Math.max(1, parseInt(params.problemNumber, 10) || 1);
  const ctx = useQuestContext();

  const [calcOpen, setCalcOpen] = useState(false);
  const [showStuckModal, setShowStuckModal] = useState(false);

  // Sync URL <-> currentIndex
  const syncedRef = useRef(false);
  useEffect(() => {
    if (!syncedRef.current) {
      syncedRef.current = true;
      const targetIndex = problemNum - 1;
      if (targetIndex !== ctx.currentIndex && targetIndex >= 0 && targetIndex < ctx.problems.length) {
        ctx.goTo(targetIndex);
      }
      return;
    }
    router.push(`/quest/${ctx.currentIndex + 1}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.currentIndex]);

  const currentProblem = ctx.problems[ctx.currentIndex];
  const questionPhase = currentProblem ? ctx.getQuestionPhase(currentProblem.id) : "question";

  // Show stuck modal when question enters tutor phase (only once per problem)
  useEffect(() => {
    if (questionPhase === "tutor" && currentProblem && !ctx.stuckModalShownIds.has(currentProblem.id)) {
      setShowStuckModal(true);
    }
  }, [questionPhase, currentProblem, ctx.stuckModalShownIds]);

  const handleStuckModalComplete = useCallback(() => {
    if (currentProblem) ctx.markStuckModalShown(currentProblem.id);
    setShowStuckModal(false);
    router.push(`/quest/${ctx.currentIndex + 1}/tutor`);
  }, [router, ctx, currentProblem]);

  const handleStuckModalDismiss = useCallback(() => {
    if (currentProblem) ctx.markStuckModalShown(currentProblem.id);
    setShowStuckModal(false);
  }, [ctx, currentProblem]);

  if (!currentProblem) return null;

  const isLocked = ctx.phase === "review" || ctx.lockedIds.has(currentProblem.id) || currentProblem.isCorrect === true;

  // Convert quest problem to quiz Problem shape for reused components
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
    passageText: currentProblem.passageText ?? null,
  };

  if (ctx.phase === "completed") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-transparent">
        <QuestResultsScreen />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col onboarding-quiz-page">
      <style dangerouslySetInnerHTML={{ __html: `
        .onboarding-quiz-page {
          background: var(--background) !important;
        }
        /* Top accent line */
        .onboarding-quiz-page-accent-line {
          height: 3px;
          width: 100%;
          background: linear-gradient(to right, var(--athena-blue), var(--athena-green), var(--athena-blue));
          z-index: 60;
        }

        /* Page container centering */
        .onboarding-quiz-page .flex-1.overflow-hidden {
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          padding: 2.5rem !important;
          overflow-y: auto !important;
          min-height: 0 !important;
        }
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex {
          display: flex !important;
          flex-direction: row !important;
          justify-content: center !important;
          align-items: stretch !important;
          gap: 2.5rem !important;
          max-width: 1200px !important;
          width: 100% !important;
          margin: auto !important;
          min-height: 0 !important;
          max-height: min(560px, calc(100vh - 320px)) !important;
        }

        /* Remove the divide line */
        .onboarding-quiz-page .divide-x > * + * {
          border-left-width: 0px !important;
        }

        /* Question Card & Answer Card sizing */
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child,
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child {
          border-radius: 1.75rem !important;
          padding: 2.5rem !important;
          position: relative !important;
          overflow-y: auto !important;
          width: 100% !important;
          display: flex !important;
          flex-direction: column !important;
          min-height: 0 !important;
          height: min(560px, calc(100vh - 320px)) !important;
          max-height: min(560px, calc(100vh - 320px)) !important;
          scroll-behavior: smooth !important;
          scrollbar-gutter: stable !important;
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
        }
        /* Subtle scrollbar */
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child::-webkit-scrollbar,
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child::-webkit-scrollbar {
          width: 4px;
        }
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child::-webkit-scrollbar-thumb,
        .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child::-webkit-scrollbar-thumb {
          background: rgba(37,99,235,0.20);
          border-radius: 99px;
        }

        /* Responsive: stack on mobile screens */
        @media (max-width: 768px) {
          .onboarding-quiz-page .flex-1.overflow-hidden {
            overflow-y: auto !important;
            align-items: flex-start !important;
            padding: 1.5rem 1rem !important;
          }
          .onboarding-quiz-page .flex-1.overflow-hidden > div.flex {
            flex-direction: column !important;
            gap: 1.5rem !important;
            max-height: none !important;
            height: auto !important;
            margin: 0 auto !important;
          }
          .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child,
          .onboarding-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child {
            padding: 1.5rem !important;
            height: auto !important;
            max-height: none !important;
          }
        }
      `}} />
      <div className="onboarding-quiz-page-accent-line" />
      <Toolbar
        displayTime={ctx.displayTime}
        isLow={ctx.isTimerLow}
        timerHidden={ctx.timerHidden}
        onToggleTimer={ctx.toggleTimerHidden}
        calcOpen={calcOpen}
        onToggleCalc={() => setCalcOpen((o) => !o)}
        onClose={() => router.push("/dashboard")}
        hasAnswers={ctx.answers.size > 0}
        subtopicName={currentProblem.subtopicName}
      />
      <SegmentProgressBar
        total={ctx.problems.length}
        currentIndex={ctx.currentIndex}
        getStatus={ctx.getQuestionStatus}
        onNavigate={() => {}}
      />

      {/* Subtopic badge */}
      <div className="flex items-center gap-2 border-b border-border bg-card px-6 py-2.5">
        <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--foreground)" }}>
          {currentProblem.topicName}
        </span>
        <span style={{ fontSize: "14px", color: "var(--muted-foreground)" }}>
          /
        </span>
        <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--muted-foreground)" }}>
          {currentProblem.subtopicName}
        </span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex w-full flex-col md:flex-row md:divide-x">
          <QuestionPanel
            problem={asProblem}
            questionNumber={ctx.currentIndex + 1}
          />
          <AnswerPanel
            problem={asProblem}
            questionNumber={ctx.currentIndex + 1}
            selectedOption={
              ctx.answers.get(currentProblem.id) ??
              (currentProblem.selectedOption ?? undefined)
            }
            isMarked={ctx.markedIds.has(currentProblem.id)}
            onSelect={(i) => ctx.handleSelectAnswer(currentProblem.id, i)}
            onToggleMark={() => ctx.toggleMark(currentProblem.id)}
            direction={ctx.direction}
            feedbackState={
              ctx.phase === "review" && ctx.answers.has(currentProblem.id)
                ? {
                    type: ctx.answers.get(currentProblem.id) === currentProblem.correctOption ? "correct" : "wrong",
                    correctOption: currentProblem.correctOption,
                  }
                : ctx.phase === "review" && !ctx.answers.has(currentProblem.id)
                ? { type: "wrong", correctOption: currentProblem.correctOption }
                : ctx.feedbackMap.get(currentProblem.id)
            }
            disabled={isLocked}
          >
            {/* Hint (1st wrong) */}
            {(questionPhase === "hint" || questionPhase === "hint2" || questionPhase === "tutor") && currentProblem.hint && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-lg border border-athena-blue/30 bg-athena-blue/5 px-4 py-3"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-athena-blue mb-1">
                  Hint
                </p>
                <div className="text-sm text-muted-foreground">
                  <MathContent content={currentProblem.hint} />
                </div>
              </motion.div>
            )}

            {/* Stronger hint (2nd wrong) */}
            {(questionPhase === "hint2" || questionPhase === "tutor") && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 rounded-lg border border-athena-blue/50 bg-athena-blue/10 px-4 py-3"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-athena-blue mb-1">
                  Try This Approach
                </p>
                <div className="text-sm text-muted-foreground">
                  <MathContent
                    content={
                      currentProblem.detailedHint ||
                      (currentProblem.solutionSteps.length > 0
                        ? `Try this approach: ${currentProblem.solutionSteps[0].instruction}`
                        : currentProblem.explanation.slice(0, 200) +
                          (currentProblem.explanation.length > 200 ? "..." : ""))
                    }
                  />
                </div>
              </motion.div>
            )}
          </AnswerPanel>
        </div>
      </div>

      <BottomBar
        currentIndex={ctx.currentIndex}
        total={ctx.problems.length}
        unansweredCount={ctx.problems.filter(p => !ctx.answers.has(p.id) && !ctx.lockedIds.has(p.id) && p.isCorrect !== true).length}
        onBack={ctx.goBack}
        onNext={ctx.goNext}
        onGoTo={ctx.goTo}
        onSubmit={ctx.handleComplete}
        getStatus={ctx.getQuestionStatus}
        sequential={false}
        nextDisabled={false}
      />

      <AnimatePresence>
        {calcOpen && ctx.phase === "active" && <Calculator />}
      </AnimatePresence>

      <AnimatePresence>
        {showStuckModal && (
          <StuckModal onComplete={handleStuckModalComplete} onDismiss={handleStuckModalDismiss} continueLabel="Get help" />
        )}
      </AnimatePresence>
    </div>
  );
}
