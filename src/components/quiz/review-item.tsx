"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { MathContent } from "./math-content";
import type { Problem } from "./types";

type ReviewItemProps = {
  problem: Problem;
  index: number;
  selectedOption: number | undefined;
};

const difficultyStyle: Record<string, React.CSSProperties> = {
  easy: { background: "rgba(104,178,152,0.15)", color: "var(--athena-green)" },
  medium: { background: "rgba(59,130,246,0.12)", color: "var(--athena-blue)" },
  hard: { background: "rgba(239,68,68,0.12)", color: "#dc2626" },
};

export function ReviewItem({ problem, index, selectedOption }: ReviewItemProps) {
  const isCorrect = selectedOption === problem.correctOption;
  const wasAnswered = selectedOption !== undefined;

  return (
    <div className="flex flex-col gap-6 md:flex-row md:h-[400px]">
      {/* Left Card: Header & Question */}
      <div className="flex-1 rounded-[1.5rem] border border-[rgba(226,232,240,0.8)] bg-white p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] overflow-y-auto thin-scrollbar">
        <div className="mb-6 flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
            style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.30)", color: "#10B981" }}
          >
            QUESTION {index + 1}
          </span>
          <span
            className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
            style={difficultyStyle[problem.difficulty] ?? { background: "var(--muted)", color: "var(--muted-foreground)" }}
          >
            {problem.difficulty}
          </span>
        </div>
        <div className="text-sm leading-[1.75] font-medium text-foreground">
          <MathContent content={problem.questionText} />
        </div>
      </div>

      {/* Right Card: Options & Explanation */}
      <div className="flex-1 flex flex-col rounded-[1.5rem] border border-[rgba(226,232,240,0.8)] bg-white p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] relative overflow-y-auto thin-scrollbar">
        {/* Status Indicator */}
        <div className="mb-6 flex items-center">
          {wasAnswered ? (
            isCorrect ? (
              <div className="flex items-center gap-1.5 rounded-full bg-[rgba(104,178,152,0.15)] px-3 py-1 text-xs font-bold text-[var(--athena-green)]">
                <CheckCircle2 className="h-4 w-4" /> Correct
              </div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-full bg-[rgba(239,68,68,0.12)] px-3 py-1 text-xs font-bold text-[#dc2626]">
                <XCircle className="h-4 w-4" /> Incorrect
              </div>
            )
          ) : (
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
              Not answered
            </span>
          )}
        </div>

        <div className="space-y-3 flex-1">
          {problem.options.map((option, i) => {
            const letter = String.fromCharCode(65 + i);
            const isThisCorrect = i === problem.correctOption;
            const isThisSelected = i === selectedOption;

            let optionStyle: React.CSSProperties = {
              background: "var(--background)",
              border: "1px solid var(--border)",
            };
            if (isThisCorrect) {
              optionStyle = {
                background: "rgba(104,178,152,0.08)",
                border: "2px solid var(--athena-green)",
              };
            } else if (isThisSelected && !isThisCorrect) {
              optionStyle = {
                background: "rgba(239,68,68,0.05)",
                border: "2px solid #dc2626",
              };
            }

            return (
              <div
                key={i}
                className="flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm transition-all"
                style={optionStyle}
              >
                <div 
                  className="flex h-6 w-6 items-center justify-center shrink-0 rounded-full font-bold text-xs"
                  style={{
                    background: isThisCorrect ? "var(--athena-green)" : (isThisSelected ? "#dc2626" : "var(--muted)"),
                    color: (isThisCorrect || isThisSelected) ? "white" : "var(--muted-foreground)"
                  }}
                >
                  {letter}
                </div>
                  <div className="flex-1 text-foreground/90 font-medium">
                    <MathContent content={option} />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mt-6 rounded-xl px-4 py-3 text-sm"
            style={{
              background: "rgba(104,178,152,0.08)",
              border: "1px solid rgba(104,178,152,0.25)",
            }}
          >
            <h4 className="mb-1 font-bold" style={{ color: "var(--athena-green)" }}>
              Explanation
            </h4>
            <div className="text-foreground/80 leading-relaxed">
              <MathContent content={problem.explanation} />
            </div>
          </div>
          
          {/* Solution Steps */}
          {problem.solutionSteps.length > 0 && (
            <div className="mt-6 rounded-lg border border-border bg-muted p-4">
              <p className="mb-3 text-sm font-bold text-foreground/80">
                Solution Steps
              </p>
              <ol className="space-y-2">
                {problem.solutionSteps.map((step) => (
                  <li key={step.step} className="text-sm text-muted-foreground leading-relaxed">
                    <span className="font-bold text-foreground/90">
                      {step.step}.
                    </span>{" "}
                    {step.instruction}
                    {step.math && (
                      <code
                        className="ml-1 rounded px-1.5 py-0.5 font-mono text-xs font-bold"
                        style={{ background: "rgba(104,178,152,0.15)", color: "var(--athena-green)" }}
                      >
                        {step.math}
                      </code>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
  );
}
