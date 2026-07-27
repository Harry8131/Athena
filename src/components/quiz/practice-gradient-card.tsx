"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MathContent } from "./math-content";
import { useSound } from "@/hooks/useSound";
import type { Problem } from "./types";

type PracticeGradientCardProps = {
  problem: Problem;
  questionNumber: number;
  onCorrect: () => void;
  onExhausted: () => void;
};

type Phase = "answering" | "hinted" | "detailed" | "revealed";

export function PracticeGradientCard({
  problem,
  questionNumber,
  onCorrect,
  onExhausted,
}: PracticeGradientCardProps) {
  const [phase, setPhase] = useState<Phase>("answering");
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongIndices, setWrongIndices] = useState<Set<number>>(new Set());
  const sound = useSound();

  const isCorrect = selected === problem.correctOption;
  const isRevealed = phase === "revealed";

  useEffect(() => {
    if (!isRevealed) return;
    
    const delay = isCorrect ? 1000 : 2500;
    const t = setTimeout(() => {
      if (isCorrect) onCorrect();
      else onExhausted();
    }, delay);
    
    return () => clearTimeout(t);
  }, [isRevealed, isCorrect, onCorrect, onExhausted]);

  const handleSelect = useCallback(
    (index: number) => {
      if (isRevealed || wrongIndices.has(index)) return;

      setSelected(index);

      if (index === problem.correctOption) {
        sound.achievement();
        setPhase("revealed");
        return;
      }

      sound.wrong();
      const next = new Set(wrongIndices);
      next.add(index);
      setWrongIndices(next);

      if (phase === "answering" && problem.hint) {
        setPhase("hinted");
      } else if (phase === "hinted" && problem.detailedHint) {
        setPhase("detailed");
      } else {
        setPhase("revealed");
      }
    },
    [isRevealed, wrongIndices, problem, phase, sound]
  );

  return (
    <div className="rounded-[1.5rem] border border-[rgba(226,232,240,0.8)] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
      {/* Question header */}
      <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-border/50">
        <div className="mb-4 flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
            style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.30)", color: "#10B981" }}
          >
            Question {questionNumber}
          </span>
          {problem.difficulty && (
            <span
              className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest"
              style={
                problem.difficulty === "easy"
                  ? { background: "rgba(104,178,152,0.15)", color: "var(--athena-green)" }
                  : problem.difficulty === "medium"
                  ? { background: "rgba(245,158,11,0.15)", color: "#d97706" }
                  : { background: "rgba(239,68,68,0.15)", color: "#dc2626" }
              }
            >
              {problem.difficulty}
            </span>
          )}
        </div>
        <div className="text-sm leading-[1.75] font-medium text-foreground">
          <MathContent content={problem.questionText} className="prose-p:m-0" />
        </div>
      </div>

      {/* Options */}
      <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-2.5">
        {problem.options.map((option, i) => {
          const isThis = selected === i;
          const isRight = i === problem.correctOption;
          const isWrong = wrongIndices.has(i);

          let btnStyle: React.CSSProperties = {
            background: "var(--background)",
            border: "2px solid var(--border)",
          };
          if (isRevealed && isRight) {
            btnStyle = { background: "rgba(104,178,152,0.08)", border: "2px solid var(--athena-green)" };
          } else if ((isRevealed && isThis && !isRight) || isWrong) {
            btnStyle = { background: "rgba(239,68,68,0.05)", border: "2px solid #dc2626", opacity: isWrong && !isRevealed ? 0.45 : 1 };
          }

          let letterStyle: React.CSSProperties = { background: "var(--muted)", color: "var(--muted-foreground)" };
          if (isRevealed && isRight) {
            letterStyle = { background: "var(--athena-green)", color: "#fff" };
          } else if ((isRevealed && isThis && !isRight) || isWrong) {
            letterStyle = { background: "#dc2626", color: "#fff" };
          }

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={isRevealed || isWrong}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition-all hover:scale-[1.01]"
              style={{ ...btnStyle, cursor: isRevealed || isWrong ? "default" : "pointer" }}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                style={letterStyle}
              >
                {isRevealed && isRight ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (isRevealed && isThis && !isRight) || isWrong ? (
                  <X className="h-3.5 w-3.5" />
                ) : (
                  String.fromCharCode(65 + i)
                )}
              </span>
              <div className="flex-1 min-w-0 font-medium text-foreground/90">
                <MathContent content={option} inverted={true} className="prose-p:m-0 prose-p:leading-snug" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Hints */}
      {(phase === "hinted" || phase === "detailed") && problem.hint && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-8 mb-4 rounded-xl px-4 py-3"
          style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.25)" }}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "var(--athena-blue)" }}>
            Think about it:
          </p>
          <p className="text-sm text-foreground/75">
            <MathContent content={problem.hint} />
          </p>
        </motion.div>
      )}

      {phase === "detailed" && problem.detailedHint && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-8 mb-4 rounded-xl px-4 py-3"
          style={{ background: "rgba(104,178,152,0.08)", border: "1px solid rgba(104,178,152,0.25)" }}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "var(--athena-green)" }}>
            Let me walk you through it:
          </p>
          <p className="text-sm text-foreground/75">
            <MathContent content={problem.detailedHint} />
          </p>
        </motion.div>
      )}

      {/* Revealed */}
      {isRevealed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mx-8 mb-8"
        >
          {isCorrect && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="flex items-center gap-1.5 mb-2"
              style={{ color: "var(--athena-green)" }}
            >
              <Check className="h-4 w-4" />
              <span className="text-sm font-bold">Correct!</span>
            </motion.div>
          )}
          <div
            className="rounded-xl px-4 py-3 text-sm"
            style={{ background: "rgba(104,178,152,0.08)", border: "1px solid rgba(104,178,152,0.25)" }}
          >
            <h4 className="mb-1 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--athena-green)" }}>
              Explanation
            </h4>
            <div className="text-foreground/80 leading-relaxed">
              <MathContent content={problem.explanation} />
            </div>
          </div>
          {!isCorrect && (
            <button
              className="mt-3 flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
              onClick={onExhausted}
            >
              Got it, continue <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}
