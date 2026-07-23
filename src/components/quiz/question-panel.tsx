"use client";

import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Lightbulb } from "lucide-react";
import { MathContent } from "./math-content";
import type { Problem } from "./types";

type QuestionPanelProps = {
  problem: Problem;
  questionNumber: number;
  hintRevealed?: boolean;
};

export function QuestionPanel({ problem, questionNumber, hintRevealed = false }: QuestionPanelProps) {
  const [hintOpen, setHintOpen] = useState(false);

  useEffect(() => {
    if (hintRevealed) setHintOpen(true);
  }, [hintRevealed]);

  return (
    <div
      className="flex-1 overflow-y-auto p-6"
    >
      {problem.passageText && (
        <div
          className="mb-6 rounded-2xl border border-border bg-muted p-4"
        >
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Passage
          </p>
          <div className="thin-scrollbar max-h-64 overflow-y-auto pr-1 text-sm leading-relaxed text-foreground/80">
            <MathContent content={problem.passageText} />
          </div>
        </div>
      )}

      <div className="mb-5">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
          style={{
            background: "rgba(16,185,129,0.12)",
            border: "1px solid rgba(16,185,129,0.30)",
            color: "#10B981",
          }}
        >
          Question {questionNumber}
        </span>
      </div>

      <div className="text-sm leading-[1.75] font-medium text-foreground">
        <MathContent content={problem.questionText} />
      </div>

      {problem.hint && hintRevealed && (
        <div className="mt-6">
          <button
            className="flex items-center gap-1.5 text-xs font-bold rounded-xl px-3 py-1.5 transition-all hover:scale-105"
            style={{
              background: "rgba(59,130,246,0.10)",
              border: "1px solid rgba(59,130,246,0.30)",
              color: "var(--athena-blue)",
            }}
            onClick={() => setHintOpen((h) => !h)}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Need a hint?
            {hintOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          {hintOpen && (
            <div
              className="mt-2 rounded-xl p-3 text-sm text-foreground"
              style={{
                background: "rgba(59,130,246,0.06)",
                border: "1px solid rgba(59,130,246,0.20)",
              }}
            >
              <MathContent content={problem.hint} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
