"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, ChevronRight } from "lucide-react";
import { PracticeGradientCard } from "@/components/quiz/practice-gradient-card";
import { LessonCongratsScreen } from "@/components/learning/lesson-congrats-screen";
import { MedicalLoader } from "@/components/onboarding/medical-loader";
import type { Problem } from "@/components/quiz/types";

type PostLessonPracticeProps = {
  topic: string;
  subtopic: string;
  subject?: "math" | "reading-writing";
  onComplete: () => void;
  maxProblems?: number;
  /** When true, calls onComplete automatically after the last problem (no summary screen). */
  autoComplete?: boolean;
  /** When provided, skip the API call and use these problems directly. */
  problems?: Problem[];
  /** Optional metadata for the congrats screen (shown when autoComplete is false). */
  topicName?: string;
  subtopicName?: string;
  lessonType?: "micro-lesson" | "quiz";
  learningObjectives?: string[];
  keyFormulas?: { latex: string; description: string }[];
};

function Confetti() {
  const colors = [
    "hsl(var(--athena-green))",
    "hsl(var(--athena-blue))",
    "#f59e0b", // yellow
    "#ec4899", // pink
    "#f97316", // orange
  ];
  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.4,
    size: 4 + Math.random() * 5,
    color: colors[i % colors.length],
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 rounded-[1.5rem]">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            bottom: "30%",
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          initial={{ y: 0, opacity: 1 }}
          animate={{
            y: -150 - Math.random() * 100,
            opacity: [1, 1, 0],
            x: (Math.random() - 0.5) * 80,
          }}
          transition={{
            duration: 1.2 + Math.random() * 0.5,
            delay: p.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

export function PostLessonPractice({
  topic,
  subtopic,
  subject = "math",
  onComplete,
  maxProblems,
  autoComplete = false,
  problems: providedProblems,
  topicName,
  subtopicName,
  lessonType,
  learningObjectives,
  keyFormulas,
}: PostLessonPracticeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["practice-problems", topic, subtopic, subject],
    queryFn: () =>
      fetch("/api/agent/practice-problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, subtopic, subject }),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed to load practice problems");
        return r.json() as Promise<{ problems: Problem[] }>;
      }),
    staleTime: 0,
    enabled: !providedProblems,
  });

  const allProblems = providedProblems ?? data?.problems ?? [];
  const problems = maxProblems != null ? allProblems.slice(0, maxProblems) : allProblems;
  const totalProblems = problems.length;
  const isDone = totalProblems > 0 && currentIndex >= totalProblems;

  // Auto-navigate when in exposure mode (no summary needed)
  useEffect(() => {
    if (isDone && autoComplete) {
      onComplete();
    }
  }, [isDone, autoComplete, onComplete]);

  const advance = useCallback(() => {
    setCurrentIndex((i) => i + 1);
  }, []);

  const handleCorrect = useCallback(() => {
    setCorrectCount((c) => c + 1);
    advance();
  }, [advance]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50">
        <MedicalLoader />
      </div>
    );
  }

  if (isError || problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <p className="text-sm text-destructive">
          Could not load practice problems.
        </p>
        <Button variant="outline" size="sm" onClick={onComplete}>
          Skip Practice
        </Button>
      </div>
    );
  }

  // Congrats / summary screen (shown only when autoComplete is false)
  if (isDone) {
    if (topicName && subtopicName && lessonType) {
      return (
        <LessonCongratsScreen
          topicName={topicName}
          subtopicName={subtopicName}
          lessonType={lessonType}
          score={{ correct: correctCount, total: totalProblems }}
          learningObjectives={learningObjectives}
          keyFormulas={keyFormulas}
          onDone={onComplete}
        />
      );
    }

    // Fallback: simple summary if no metadata props provided
    const isPerfect = correctCount === totalProblems;
    return (
      <div className="flex h-full flex-col bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="w-full max-w-sm rounded-[1.5rem] border border-[rgba(226,232,240,0.8)] bg-white p-10 shadow-[0_8px_30px_rgba(0,0,0,0.06)] text-center flex flex-col items-center gap-6 relative"
        >
          {isPerfect && <Confetti />}
          
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 250, damping: 18, delay: 0.1 }}
            className="flex h-20 w-20 items-center justify-center rounded-full z-10"
            style={{
              background: isPerfect ? "rgba(16,185,129,0.10)" : "rgba(59,130,246,0.10)",
              border: isPerfect ? "2px solid rgba(16,185,129,0.30)" : "2px solid rgba(59,130,246,0.30)",
            }}
          >
            {isPerfect ? (
              <CheckCircle className="h-10 w-10" style={{ color: "var(--athena-green)" }} />
            ) : (
              <XCircle className="h-10 w-10" style={{ color: "var(--athena-blue)" }} />
            )}
          </motion.div>

          {/* Score */}
          <div className="flex flex-col items-center gap-1 z-10">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-foreground">{correctCount}</span>
              <span className="text-xl font-bold text-muted-foreground">/{totalProblems}</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-1">Correct</p>
          </div>

          {/* Message */}
          <p className="text-sm font-medium z-10" style={{ color: isPerfect ? "var(--athena-green)" : "var(--athena-blue)" }}>
            {isPerfect ? "Perfect! Great work. 🎉" : "Keep practicing, you're making progress!"}
          </p>

          {/* Done button */}
          <button
            onClick={onComplete}
            className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 shadow-[0_4px_14px_rgba(37,99,235,0.30)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.40)] hover:-translate-y-[1px] z-10"
          >
            Done
            <ChevronRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    );
  }

  const currentProblem = problems[currentIndex];
  if (!currentProblem) return null;

  return (
    <div className="flex h-full flex-col bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] overflow-hidden">
      {/* Top toolbar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-6">
        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Practice Mode
        </span>
        <span className="text-xs font-bold text-muted-foreground">
          {currentIndex + 1} / {totalProblems}
        </span>
      </div>

      {/* Thin progress bar */}
      <div className="h-1 w-full bg-muted shrink-0">
        <motion.div
          className="h-full rounded-r-full"
          style={{ background: "linear-gradient(90deg, #68b298, #8ecfb8)" }}
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex) / totalProblems) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto thin-scrollbar p-4 md:p-6">
        <div className="min-h-full flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentProblem.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl py-4"
            >
              <PracticeGradientCard
                problem={currentProblem}
                questionNumber={currentIndex + 1}
                onCorrect={handleCorrect}
                onExhausted={advance}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
