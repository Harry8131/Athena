"use client";

import type { QuestionStatus } from "./types";

type SegmentProgressBarProps = {
  total: number;
  currentIndex: number;
  getStatus: (index: number) => QuestionStatus;
  onNavigate: (index: number) => void;
};

const statusStyles: Record<QuestionStatus, React.CSSProperties> = {
  unanswered: { background: "rgba(0,0,0,0.12)" },
  answered: { background: "linear-gradient(90deg, #10B981, #059669)" },
  marked: { background: "linear-gradient(90deg, var(--athena-blue), var(--athena-blue-light))" },
};

export function SegmentProgressBar({
  total,
  currentIndex,
  getStatus,
  onNavigate,
}: SegmentProgressBarProps) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-border bg-card px-4 py-2" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .flex.gap-1.overflow-x-auto::-webkit-scrollbar { display: none; }
      `}} />
      {Array.from({ length: total }, (_, i) => {
        const status = getStatus(i);
        const isCurrent = i === currentIndex;
        return (
          <button
            key={i}
            onClick={() => onNavigate(i)}
            className="h-1.5 flex-1 min-w-[12px] rounded-full transition-all"
            style={{
              ...statusStyles[status],
              ...(isCurrent && status === "unanswered" ? { background: "rgba(37,99,235,0.35)" } : {}),
              boxShadow: isCurrent ? (status === "answered" ? "0 0 6px rgba(16,185,129,0.8)" : "0 0 6px rgba(37,99,235,0.6)") : "none",
              transform: isCurrent ? "scaleY(1.5)" : "none",
            }}
            aria-label={`Question ${i + 1}: ${status}`}
          />
        );
      })}
    </div>
  );
}
