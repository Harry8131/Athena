"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MathContent } from "@/components/quiz/math-content";
import type { Problem } from "@/components/quiz/types";
import type { FeedbackState } from "@/components/quiz/answer-panel";

type TutorQuestionCardProps = {
  problem: Problem;
  questionNumber: number;
  selectedOption?: number;
  feedbackState?: FeedbackState;
  onSelect: (optionIndex: number) => void;
};

const OPTION_LABELS = ["A", "B", "C", "D"];

export function TutorQuestionCard({
  problem,
  questionNumber,
  selectedOption,
  feedbackState,
  onSelect,
}: TutorQuestionCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ type: "spring", stiffness: 400, damping: 30, delay: 0.1 }}
      className="fixed top-20 left-6 z-[61]"
    >
      <AnimatePresence initial={false} mode="wait">
        {collapsed ? (
          <motion.button
            key="collapsed"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            onClick={() => setCollapsed(false)}
            className="flex items-center justify-center h-10 w-10 rounded-full text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            style={{ background: "#ffffff", border: "1px solid #E5E7EB", color: "#10B981", boxShadow: "0 2px 12px rgba(15,23,42,0.10), 0 1px 3px rgba(15,23,42,0.06)" }}
          >
            {questionNumber}
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="w-[320px]"
          >
            <div
              className="rounded-2xl overflow-hidden max-h-[calc(100vh-200px)] overflow-y-auto"
              style={{
                background: "#ffffff",
                border: "1px solid #E5E7EB",
                boxShadow: "0 8px 32px rgba(15,23,42,0.14)",
                color: "var(--foreground)",
              }}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-4 pt-3 pb-2"
                style={{ background: "rgba(16,185,129,0.06)", borderBottom: "1px solid #E5E7EB" }}
              >
                <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                  Question {questionNumber}
                </div>
                <button
                  onClick={() => setCollapsed(true)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg transition-all hover:scale-105"
                  style={{ background: "var(--muted)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }}
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
              </div>

              {/* Question text */}
              <div className="px-4 py-3 text-sm">
                <MathContent content={problem.questionText} />
              </div>

              {/* Answer options */}
              <div className="px-3 pb-3 space-y-1.5">
                {problem.options.map((option, i) => {
                  const isSelected = selectedOption === i;
                  const isCorrect = feedbackState?.type === "correct" && isSelected;
                  const isWrong = feedbackState?.type === "wrong" && isSelected;

                  let btnStyle: React.CSSProperties = {
                    background: "#ffffff",
                    border: "1px solid #E5E7EB",
                    color: "var(--foreground)",
                  };
                  if (!feedbackState && isSelected) {
                    btnStyle = { background: "rgba(16,185,129,0.10)", border: "1px solid rgba(16,185,129,0.40)", color: "var(--foreground)" };
                  }
                  if (isCorrect) btnStyle = { background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.40)", color: "var(--foreground)" };
                  if (isWrong) btnStyle = { background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.40)", color: "var(--foreground)" };

                  let labelStyle: React.CSSProperties = { background: "var(--muted)", color: "var(--muted-foreground)" };
                  if (!feedbackState && isSelected) labelStyle = { background: "#10B981", color: "#ffffff" };
                  if (isCorrect) labelStyle = { background: "#22c55e", color: "#ffffff" };
                  if (isWrong) labelStyle = { background: "#ef4444", color: "#ffffff" };

                  return (
                    <button
                      key={i}
                      onClick={() => onSelect(i)}
                      disabled={!!feedbackState}
                      className="w-full flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-all hover:border-blue-200/70 disabled:cursor-not-allowed"
                      style={btnStyle}
                    >
                      <span
                        className="flex items-center justify-center h-5 w-5 rounded-full text-xs font-bold shrink-0 mt-0.5"
                        style={labelStyle}
                      >
                        {OPTION_LABELS[i]}
                      </span>
                      <span className="flex-1 leading-relaxed">
                        <MathContent content={option} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
