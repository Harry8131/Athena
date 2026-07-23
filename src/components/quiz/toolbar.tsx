"use client";

import { useState } from "react";
import { Calculator, X, Eye, EyeOff, BookOpen } from "lucide-react";

type ToolbarProps = {
  displayTime: string;
  isLow: boolean;
  timerHidden: boolean;
  onToggleTimer: () => void;
  calcOpen: boolean;
  onToggleCalc: () => void;
  onClose: () => void;
  hasAnswers: boolean;
  subtopicName: string;
  showTimer?: boolean;
  showCalc?: boolean;
  showClose?: boolean;
  title?: string;
  onSkip?: () => void;
  skipLabel?: string;
};

export function Toolbar({
  displayTime,
  isLow,
  timerHidden,
  onToggleTimer,
  calcOpen,
  onToggleCalc,
  onClose,
  hasAnswers,
  subtopicName,
  showTimer = true,
  showCalc = true,
  showClose = true,
  title,
  onSkip,
  skipLabel = "Skip",
}: ToolbarProps) {
  const [showDirections, setShowDirections] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const handleClose = () => {
    if (hasAnswers) {
      setConfirmExit(true);
    } else {
      onClose();
    }
  };

  const glassBtn =
    "flex items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold transition-all hover:scale-105 cursor-pointer";

  return (
    <>
      {/* Toolbar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
        {/* Left: Directions + title */}
        <div className="flex items-center gap-3">
          <button
            className={glassBtn}
            onClick={() => setShowDirections((d) => !d)}
            style={{
              background: "linear-gradient(90deg, #5B9BF8, #2563EB)",
              border: "1px solid rgba(37,99,235,0.50)",
              color: "#ffffff",
              boxShadow: "0 4px 12px rgba(37,99,235,0.15)",
            }}
          >
            <BookOpen className="mr-1.5 h-3.5 w-3.5" style={{ color: "#ffffff" }} />
            Directions
          </button>
          <span className="hidden sm:inline text-sm font-bold tracking-wide text-foreground">
            {title ?? subtopicName}
          </span>
        </div>

        {/* Center: Timer */}
        {showTimer && (
          <div className="flex items-center gap-2">
            {!timerHidden && (
              <div
                className="flex items-center gap-2 rounded-xl px-4 py-1.5"
                style={{
                  background: isLow ? "rgba(239,68,68,0.10)" : "var(--muted)",
                  border: isLow
                    ? "1px solid rgba(239,68,68,0.40)"
                    : "1px solid var(--border)",
                }}
              >
                <span
                  className="font-mono text-base font-bold tabular-nums tracking-widest"
                  style={{ color: isLow ? "#dc2626" : "var(--foreground)" }}
                >
                  {displayTime}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Right: Calc + close */}
        <div className="flex items-center gap-2">
          {onSkip && (
            <button
              onClick={onSkip}
              className={glassBtn}
              style={{
                background: "linear-gradient(90deg, #5B9BF8, #2563EB)",
                border: "1px solid rgba(37,99,235,0.50)",
                color: "#ffffff",
                boxShadow: "0 4px 12px rgba(37,99,235,0.15)",
              }}
            >
              {skipLabel}
            </button>
          )}
          {showCalc && (
            <button
              onClick={onToggleCalc}
              className="flex h-8 w-8 items-center justify-center rounded-xl transition-all hover:scale-105"
              style={
                calcOpen
                  ? { background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.45)", color: "var(--athena-blue)" }
                  : { background: "var(--muted)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }
              }
            >
              <Calculator className="h-4 w-4" />
            </button>
          )}
          {showClose && (
            <button
              onClick={handleClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl transition-all hover:scale-105"
              style={{ background: "rgba(239, 68, 68, 0.10)", border: "1px solid rgba(239, 68, 68, 0.35)", color: "#dc2626" }}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Directions panel — click the Directions button again to close */}
      {showDirections && (
        <div className="border-b border-border bg-muted px-5 py-4 text-sm">
          <p className="font-bold text-foreground mb-1.5">Directions</p>
          <p className="text-muted-foreground">
            Answer each question by selecting the best answer from the choices provided. You can navigate using the Next button.
            Mark questions for review if you want to revisit them. When finished, click Submit to see your results.
          </p>
        </div>
      )}

      {confirmExit && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.45)" }}
          onClick={() => setConfirmExit(false)}
        >
          <div
            className="relative mx-4 w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-1 text-foreground">Exit Quiz?</h2>
            <p className="text-sm mb-6 text-muted-foreground">
              You have unsaved answers. Your progress will be lost if you exit now.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmExit(false)}
                className="rounded-xl border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground transition-all hover:scale-105"
              >
                Cancel
              </button>
              <button
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
                style={{ background: "#dc2626" }}
              >
                Exit Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
