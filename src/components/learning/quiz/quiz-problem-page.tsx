"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { useQuizRouteContext } from "@/components/learning/quiz/quiz-route-context";
import { Toolbar } from "@/components/quiz/toolbar";
import { SegmentProgressBar } from "@/components/quiz/segment-progress-bar";
import { QuestionPanel } from "@/components/quiz/question-panel";
import { AnswerPanel } from "@/components/quiz/answer-panel";
import { BottomBar } from "@/components/quiz/bottom-bar";
import { Calculator } from "@/components/quiz/calculator";
import { ResultsScreen } from "@/components/quiz/results-screen";
import { PostLessonPractice } from "@/components/learning/post-lesson-practice";
import { StuckModal } from "@/components/quiz/stuck-modal";

export function QuizProblemPageContent() {
  const router = useRouter();
  const params = useParams<{ problemNumber: string }>();
  const problemNum = Math.max(1, parseInt(params.problemNumber, 10) || 1);
  const {
    problems,
    topicName,
    subtopicName,
    subject,
    basePath,
    quiz,
    timer,
    feedbackMap,
    lockedIds,
    direction,
    setSaveStatus,
    setFeedbackMap,
    setLockedIds,
    handleSelectAnswer,
    stuckModalShownIds,
    markStuckModalShown,
  } = useQuizRouteContext();

  const [calcOpen, setCalcOpen] = useState(false);
  const [showPractice, setShowPractice] = useState(false);
  const [practiceCompleted, setPracticeCompleted] = useState(false);
  const [showStuckModal, setShowStuckModal] = useState(false);

  const { mutate: fetchSummary, data: aiSummary } = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/lesson-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicName,
          subtopicName,
          lessonType: "quiz",
          score: { correct: quiz.score, total: problems.length },
        }),
      });
      if (!res.ok) throw new Error("Failed to generate summary");
      return res.json() as Promise<{
        greeting: string;
        summary: string;
        encouragement: string;
      }>;
    },
  });

  const quizBase = `${basePath}/quiz`;

  // On first mount: sync quiz state to the URL param (handles refresh / direct navigation).
  // On subsequent index changes: sync URL to quiz state (handles advancing questions).
  const syncedRef = useRef(false);
  useEffect(() => {
    if (!syncedRef.current) {
      syncedRef.current = true;
      const targetIndex = problemNum - 1;
      if (targetIndex !== quiz.currentIndex && targetIndex >= 0 && targetIndex < problems.length) {
        quiz.goTo(targetIndex);
      }
      return;
    }
    router.push(`${quizBase}/${quiz.currentIndex + 1}`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.currentIndex]);

  const currentProblem = problems[quiz.currentIndex];
  const questionPhase = currentProblem ? quiz.getQuestionPhase(currentProblem.id) : "question";
  const hasCorrectAnswer =
    currentProblem && quiz.answers.get(currentProblem.id) === currentProblem.correctOption;
  const isMarked = currentProblem ? quiz.markedIds.has(currentProblem.id) : false;
  const canAdvance = questionPhase === "question" && (!!hasCorrectAnswer || isMarked);

  // Fetch AI summary when quiz is submitted
  const summaryFetchedRef = useRef(false);
  useEffect(() => {
    if (quiz.phase === "submitted" && !summaryFetchedRef.current) {
      summaryFetchedRef.current = true;
      fetchSummary();
    }
  }, [quiz.phase, fetchSummary]);

  // Show stuck modal when question enters tutor phase (only once per problem)
  useEffect(() => {
    if (questionPhase === "tutor" && currentProblem && !stuckModalShownIds.has(currentProblem.id)) {
      setShowStuckModal(true);
    }
  }, [questionPhase, currentProblem, stuckModalShownIds]);

  const handleStuckModalComplete = useCallback(() => {
    if (currentProblem) markStuckModalShown(currentProblem.id);
    setShowStuckModal(false);
    router.push(`${quizBase}/${quiz.currentIndex + 1}/tutor`);
  }, [router, quizBase, quiz.currentIndex, currentProblem, markStuckModalShown]);

  const handleStuckModalDismiss = useCallback(() => {
    if (currentProblem) markStuckModalShown(currentProblem.id);
    setShowStuckModal(false);
  }, [currentProblem, markStuckModalShown]);

  if (!currentProblem) return null;

  if (quiz.phase === "submitted") {
    if (showPractice) {
      return (
        <div className="fixed inset-0 z-50 flex flex-col bg-background">
          <PostLessonPractice
            topic={topicName}
            subtopic={subtopicName}
            subject={subject ?? "math"}
            onComplete={() => {
              setShowPractice(false);
              setPracticeCompleted(true);
            }}
          />
        </div>
      );
    }
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-background">
        <ResultsScreen
          problems={problems}
          answers={quiz.answers}
          score={quiz.score}
          elapsed={timer.elapsed}
          aiSummary={aiSummary}
          onRetry={() => {
            setSaveStatus("idle");
            setFeedbackMap(new Map());
            setLockedIds(new Set());
            setShowPractice(false);
            setPracticeCompleted(false);
            quiz.restart();
            router.push(`${quizBase}/1`);
          }}
          onClose={() => router.push(basePath)}
          onPractice={practiceCompleted ? undefined : () => setShowPractice(true)}
          subtopicName={subtopicName}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col learning-quiz-page bg-background">
      <style dangerouslySetInnerHTML={{ __html: `
        /* ── Layout ── */
        .learning-quiz-page .flex-1.overflow-hidden {
          display: flex !important;
          justify-content: center !important;
          align-items: center !important;
          padding: 2rem !important;
          overflow-y: auto !important;
          min-height: 0 !important;
        }
        .learning-quiz-page .flex-1.overflow-hidden > div.flex {
          display: flex !important;
          flex-direction: row !important;
          justify-content: center !important;
          align-items: stretch !important;
          gap: 1.75rem !important;
          max-width: 1180px !important;
          width: 100% !important;
          min-height: 0 !important;
          max-height: min(560px, calc(100vh - 320px)) !important;
        }
        .learning-quiz-page .divide-x > * + * {
          border-left-width: 0px !important;
        }

        /* ── Cards ── */
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child,
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child {
          border-radius: 1.75rem !important;
          padding: 2.25rem !important;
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
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child::-webkit-scrollbar,
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child::-webkit-scrollbar {
          width: 4px;
        }
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child::-webkit-scrollbar-thumb,
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child::-webkit-scrollbar-thumb {
          background: rgba(37,99,235,0.20);
          border-radius: 99px;
        }
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child::-webkit-scrollbar-track,
        .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child::-webkit-scrollbar-track {
          margin-top: 2rem;
          margin-bottom: 2rem;
        }

        /* ── Mobile ── */
        @media (max-width: 768px) {
          .learning-quiz-page .flex-1.overflow-hidden {
            align-items: flex-start !important;
            padding: 1.25rem 1rem !important;
          }
          .learning-quiz-page .flex-1.overflow-hidden > div.flex {
            flex-direction: column !important;
            gap: 1.25rem !important;
            max-height: none !important;
          }
          .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:first-child,
          .learning-quiz-page .flex-1.overflow-hidden > div.flex > div:last-child {
            max-height: none !important;
            height: auto !important;
            padding: 1rem !important;
            border-radius: 1rem !important;
          }
        }
      `}} />
      <Toolbar
        displayTime={timer.displayTime}
        isLow={timer.isLow}
        timerHidden={timer.hidden}
        onToggleTimer={timer.toggleHidden}
        calcOpen={calcOpen}
        onToggleCalc={() => setCalcOpen((o) => !o)}
        onClose={() => router.push(basePath)}
        hasAnswers={quiz.answers.size > 0}
        subtopicName={subtopicName}
      />
      <SegmentProgressBar
        total={problems.length}
        currentIndex={quiz.currentIndex}
        getStatus={quiz.getQuestionStatus}
        onNavigate={(i) => {
          quiz.goTo(i);
          router.push(`${quizBase}/${i + 1}`);
        }}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentProblem.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.2 }}
            className="flex w-full h-full flex-col md:flex-row md:divide-x absolute inset-0"
          >
          <QuestionPanel
            problem={currentProblem}
            questionNumber={quiz.currentIndex + 1}
          />
          <AnswerPanel
            problem={currentProblem}
            questionNumber={quiz.currentIndex + 1}
            selectedOption={quiz.answers.get(currentProblem.id)}
            isMarked={quiz.markedIds.has(currentProblem.id)}
            onSelect={(i) => handleSelectAnswer(currentProblem.id, i)}
            onToggleMark={() => quiz.toggleMark(currentProblem.id)}
            direction={direction}
            feedbackState={feedbackMap.get(currentProblem.id)}
            disabled={lockedIds.has(currentProblem.id) || hasCorrectAnswer}
            questionPhase={questionPhase}
          >
            {questionPhase === "hint" && currentProblem.hint && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-2xl px-4 py-3"
                style={{
                  background: "rgba(59,130,246,0.06)",
                  border: "1px solid rgba(59,130,246,0.30)",
                }}
              >
                <p className="text-xs font-bold uppercase tracking-widest mb-1 text-athena-blue">
                  Hint
                </p>
                <p className="text-sm text-foreground">{currentProblem.hint}</p>
              </motion.div>
            )}
          </AnswerPanel>
          </motion.div>
        </AnimatePresence>
      </div>

      <BottomBar
        currentIndex={quiz.currentIndex}
        total={problems.length}
        unansweredCount={quiz.unansweredCount}
        markedCount={quiz.markedIds.size}
        onBack={quiz.goBack}
        onNext={quiz.goNext}
        onGoTo={quiz.goTo}
        onSubmit={quiz.submit}
        getStatus={quiz.getQuestionStatus}
        sequential={false}
        nextDisabled={!canAdvance}
      />

      <AnimatePresence>
        {calcOpen && quiz.phase === "active" && <Calculator />}
      </AnimatePresence>

      <AnimatePresence>
        {showStuckModal && (
          <StuckModal onComplete={handleStuckModalComplete} onDismiss={handleStuckModalDismiss} continueLabel="Get help" />
        )}
      </AnimatePresence>
    </div>
  );
}
