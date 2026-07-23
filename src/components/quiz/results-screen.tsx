"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Clock, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReviewItem } from "./review-item";
import type { Problem } from "./types";

type ResultsScreenProps = {
  problems: Problem[];
  answers: Map<string, number>;
  score: number;
  elapsed: number;
  onRetry: () => void;
  onClose?: () => void;
  onPractice?: () => void;
  aiSummary?: { greeting: string; summary: string; encouragement: string };
  subtopicName?: string;
};

export function ResultsScreen({
  problems,
  answers,
  score,
  elapsed,
  onRetry,
  onClose,
  onPractice,
  aiSummary,
  subtopicName,
}: ResultsScreenProps) {
  const [reviewMode, setReviewMode] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const total = problems.length;
  const pct = Math.round((score / total) * 100);

  const formatTime = (seconds: number) => {
    const h = Math.floor(Math.abs(seconds) / 3600);
    const m = Math.floor((Math.abs(seconds) % 3600) / 60);
    const s = Math.abs(seconds) % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (reviewMode) {
    const currentProblem = problems[currentIndex];
    return (
      <div className="flex h-full flex-col text-foreground bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] overflow-hidden">
        {/* Header like Toolbar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-6">
          <div className="flex">
            <button 
              onClick={() => setReviewMode(false)} 
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all hover:bg-slate-100 text-muted-foreground hover:text-foreground whitespace-nowrap"
            >
              <span>&larr;</span> Back to Summary
            </button>
          </div>
          <div className="w-[120px]" /> {/* Spacer */}
        </div>

        <div className="flex-1 overflow-hidden p-6 w-full max-w-[1200px] mx-auto flex items-center justify-center">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full"
          >
            <ReviewItem
              problem={currentProblem}
              index={currentIndex}
              selectedOption={answers.get(currentProblem.id)}
            />
          </motion.div>
        </div>
        
        {/* Bottom Bar fixed */}
        <div className="shrink-0 border-t border-border bg-white px-6 py-4 flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
          <div className="w-[200px]"></div>
          
          <span className="font-bold text-xs uppercase tracking-widest text-muted-foreground">
             Question {currentIndex + 1} of {total}
          </span>
          
          <div className="flex items-center justify-end gap-3 w-[200px]">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="rounded-full border border-border bg-white px-6 py-2.5 text-sm font-bold text-foreground shadow-sm transition-all hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentIndex((prev) => Math.min(total - 1, prev + 1))}
              disabled={currentIndex === total - 1}
              className="rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_12px_rgba(37,99,235,0.25)] transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col text-foreground">
      {/* Top back navigation */}
      {onClose && (
        <div className="flex h-14 shrink-0 items-center border-b border-border bg-card px-4">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all hover:bg-slate-100 text-muted-foreground hover:text-foreground whitespace-nowrap"
          >
            <span>&larr;</span> {subtopicName ? `Back to ${subtopicName}` : "Back"}
          </button>
        </div>
      )}
      <div className="flex-1 flex flex-col bg-slate-50/30 overflow-y-auto items-center justify-center p-6 relative">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="w-full max-w-[26rem] mx-auto space-y-4"
      >
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(104,178,152,0.10)] border-[1.5px] border-[rgba(104,178,152,0.35)]">
            <Trophy className="h-7 w-7 text-athena-green" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Quiz Complete!</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {pct >= 80
              ? "Outstanding performance!"
              : pct >= 60
                ? "Good effort, keep pushing!"
                : "Every attempt makes you stronger."}
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 text-center rounded-2xl bg-card border border-border shadow-[0_2px_12px_rgba(15,23,42,0.06)] transition-all hover:shadow-[0_8px_24px_rgba(37,99,235,0.10)] hover:-translate-y-[1px] hover:border-[rgba(37,99,235,0.30)]">
            <Target className="mx-auto mb-1 h-5 w-5 text-athena-green" />
            <p className="text-xl font-black text-foreground">{score}/{total}</p>
            <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Correct</p>
          </div>
          <div className="p-3 text-center flex flex-col justify-center items-center rounded-2xl bg-card border border-border shadow-[0_2px_12px_rgba(15,23,42,0.06)] transition-all hover:shadow-[0_8px_24px_rgba(37,99,235,0.10)] hover:-translate-y-[1px] hover:border-[rgba(37,99,235,0.30)]">
            <div className="text-xl font-black text-athena-green">{pct}%</div>
            <p className="mt-1 text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Accuracy</p>
          </div>
          <div className="p-3 text-center rounded-2xl bg-card border border-border shadow-[0_2px_12px_rgba(15,23,42,0.06)] transition-all hover:shadow-[0_8px_24px_rgba(37,99,235,0.10)] hover:-translate-y-[1px] hover:border-[rgba(37,99,235,0.30)]">
            <Clock className="mx-auto mb-1 h-5 w-5 text-athena-blue" />
            <p className="text-xl font-black text-foreground">{formatTime(elapsed)}</p>
            <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Time</p>
          </div>
        </div>

        {/* Action */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            onClick={onRetry}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card py-2.5 text-sm font-bold text-foreground transition-all hover:bg-muted mb-2"
          >
            Retry Quiz
          </button>

          <div className="flex w-full gap-2">
            <button
              onClick={() => setReviewMode(true)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-athena-blue bg-athena-blue/10 py-2.5 px-2 text-[13px] font-bold text-athena-blue transition-all hover:bg-athena-blue/20"
            >
              Review
            </button>

            {onPractice && (
              <button
                onClick={onPractice}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--athena-green)] bg-[rgba(104,178,152,0.10)] py-2.5 px-2 text-[13px] font-bold text-[var(--athena-green)] transition-all hover:bg-[rgba(104,178,152,0.20)]"
              >
                Practice More
              </button>
            )}
          </div>

        </div>
        
        {/* AI tutor summary */}
        {aiSummary && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 w-full text-center rounded-2xl bg-card border border-border p-4 shadow-[0_2px_12px_rgba(15,23,42,0.06)]"
          >
            <p className="text-xs text-muted-foreground">
              {aiSummary.summary}
            </p>
            <p className="mt-1 text-xs font-bold text-athena-green">
              {aiSummary.encouragement}
            </p>
          </motion.div>
        )}
      </motion.div>
      </div>
    </div>
  );
}
