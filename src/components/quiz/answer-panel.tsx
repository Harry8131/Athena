"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Bookmark } from "lucide-react";
import { MathContent } from "./math-content";
import type { Problem } from "./types";

export type FeedbackState = {
  type: "correct" | "wrong";
  correctOption: number;
};

type AnswerPanelProps = {
  problem: Problem;
  questionNumber: number;
  selectedOption: number | undefined;
  isMarked: boolean;
  onSelect: (optionIndex: number) => void;
  onToggleMark: () => void;
  direction: number;
  feedbackState?: FeedbackState;
  disabled?: boolean;
  showMark?: boolean;
  questionPhase?: string;
  children?: React.ReactNode;
};

export function AnswerPanel({
  problem,
  questionNumber,
  selectedOption,
  isMarked,
  onSelect,
  onToggleMark,
  direction,
  feedbackState,
  disabled,
  showMark = true,
  questionPhase,
  children,
}: AnswerPanelProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-4 sm:mb-6 flex items-center justify-start">
        {showMark && (
          <button
            onClick={onToggleMark}
            disabled={disabled}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all hover:scale-105 ${disabled ? 'opacity-50 cursor-not-allowed hover:scale-100' : ''}`}
            style={
              isMarked
                ? { background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.40)", color: "var(--athena-blue)" }
                : { background: "var(--muted)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }
            }
          >
            <Bookmark className={`h-3.5 w-3.5 ${isMarked ? "fill-athena-blue" : ""}`} />
            Mark for Review
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={problem.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -20 }}
          transition={{ duration: 0.2 }}
          className="space-y-2.5 sm:space-y-3"
        >
          {problem.options.map((option, i) => {
            const letter = String.fromCharCode(65 + i);
            const isSelected = selectedOption === i;
            const isCorrectFeedback = feedbackState?.type === "correct" && i === feedbackState.correctOption;
            const isWrongFeedback = feedbackState?.type === "wrong" && isSelected;
            const isDimmed = feedbackState && !isCorrectFeedback && !isWrongFeedback;

            const isHintPhase = questionPhase === "hint" && !feedbackState;
            const isHintCorrect = isHintPhase && i === problem.correctOption;
            const isHintWrong = isHintPhase && isSelected && selectedOption !== problem.correctOption;
            const isHintDimmed = isHintPhase && !isHintCorrect && !isHintWrong;

            // --- Priority Rules & Color Logic ---

            // 1. Correct Feedback: (Green)
            if (isCorrectFeedback) {
              return renderOptionButton({
                btnStyle: {
                  background: "rgba(34, 197, 94, 0.08)",
                  border: "2px solid #22c55e",
                  color: "var(--foreground)",
                  opacity: 1, // Full opacity for the correct answer
                },
                letterStyle: { background: "#22c55e", border: "1px solid #22c55e", color: "#ffffff" }
              });
            }

            // 2. Wrong Feedback: (Red)
            if (isWrongFeedback) {
               return renderOptionButton({
                btnStyle: {
                  background: "rgba(239, 68, 68, 0.08)",
                  border: "2px solid #ef4444", // Bright red border
                  color: "var(--foreground)",
                  opacity: 1, // Full opacity for the selected wrong answer
                },
                letterStyle: { background: "#ef4444", border: "1px solid #ef4444", color: "#ffffff" }
              });
            }

            // 3. User Selection (No Feedback): (Blue/Default style)
            if (isSelected) {
               return renderOptionButton({
                  btnStyle: {
                    background: "rgba(59,130,246,0.08)",
                    border: "2px solid var(--athena-blue)",
                    color: "var(--foreground)",
                    opacity: 1, // Full opacity when selected
                  },
                  letterStyle: { background: "var(--athena-blue)", border: "1px solid var(--athena-blue)", color: "#ffffff" }
              });
            }

            // 4. Default / Dimmed state
            return renderOptionButton({
                btnStyle: {
                  background: "var(--card)",
                  border: "2px solid var(--border)",
                  color: "var(--foreground)",
                  opacity: (isDimmed || isHintDimmed) ? 0.45 : 1, // Standard dimming
                },
                letterStyle: { background: "var(--muted)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }
            });

            // Helper function to render the actual button
            function renderOptionButton({ btnStyle, letterStyle }: { btnStyle: React.CSSProperties, letterStyle: React.CSSProperties }) {
              return (
                <motion.button
                  key={i}
                  whileTap={!disabled ? { scale: 0.98 } : undefined}
                  whileHover={!disabled && !feedbackState ? { scale: 1.01 } : undefined}
                  onClick={() => !disabled && onSelect(i)}
                  disabled={disabled}
                  className="flex w-full items-center gap-2.5 sm:gap-3 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-left text-sm transition-all"
                  style={btnStyle}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={letterStyle}
                  >
                    {letter}
                  </span>
                  <span>
                    <MathContent content={option.replace(/^[A-E][\.\)]\s*/i, '')} />
                  </span>
                </motion.button>
              );
            }
          })}
        </motion.div>
      </AnimatePresence>

      {children}
    </div>
  );
}