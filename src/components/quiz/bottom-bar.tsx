"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { QuestionNavigator } from "./question-navigator";
import type { QuestionStatus } from "./types";

type BottomBarProps = {
  currentIndex: number;
  total: number;
  unansweredCount: number;
  markedCount?: number;
  onBack: () => void;
  onNext: () => void;
  onGoTo: (index: number) => void;
  onSubmit: () => void;
  getStatus: (index: number) => QuestionStatus;
  sequential?: boolean;
  nextDisabled?: boolean;
  onFinish?: () => void;
};

export function BottomBar({
  currentIndex,
  total,
  unansweredCount,
  markedCount = 0,
  onBack,
  onNext,
  onGoTo,
  onSubmit,
  getStatus,
  sequential = false,
  nextDisabled,
  onFinish,
}: BottomBarProps) {
  const [navOpen, setNavOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const isLast = currentIndex === total - 1;

  const handleSubmitClick = () => {
    if (onFinish) {
      onFinish();
    } else if (unansweredCount > 0 || markedCount > 0) {
      setConfirmSubmit(true);
    } else {
      onSubmit();
    }
  };

  const handleNavJump = (index: number) => {
    onGoTo(index);
    setNavOpen(false);
  };

  const glassStyle: React.CSSProperties = {
    borderTop: "1px solid var(--border)",
  };

  const primaryBtnStyle: React.CSSProperties = {
    background: "linear-gradient(90deg, #5B9BF8, #2563EB)",
    border: "1px solid rgba(37,99,235,0.50)",
    color: "#ffffff",
    boxShadow: nextDisabled ? "none" : "0 4px 12px rgba(37,99,235,0.25)",
    opacity: nextDisabled ? 0.5 : 1,
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .shiny-next-btn {
          position: relative !important;
          overflow: hidden !important;
        }
        .shiny-next-btn::after {
          content: '' !important;
          position: absolute !important;
          top: -50% !important;
          left: -60% !important;
          width: 30% !important;
          height: 200% !important;
          background: rgba(255, 255, 255, 0.35) !important;
          transform: rotate(30deg) !important;
          transition: none !important;
          animation: button-shine-glide 3s infinite ease-in-out !important;
          pointer-events: none !important;
        }
        @keyframes button-shine-glide {
          0% { left: -60%; }
          30% { left: 130%; }
          100% { left: 130%; }
        }
      `}} />
      <div className="flex h-14 shrink-0 items-center justify-between bg-card px-4" style={glassStyle}>
        {!sequential ? (
          <button
            onClick={() => setNavOpen(true)}
            className="flex items-center gap-1 rounded-xl border border-border bg-muted px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-muted-foreground transition-all hover:scale-105"
          >
            Question {currentIndex + 1} of {total}
            <ChevronDown className="ml-0.5 h-3.5 w-3.5 opacity-70" />
          </button>
        ) : (
          <span className="text-xs sm:text-sm font-semibold text-muted-foreground">
            Question {currentIndex + 1} of {total}
          </span>
        )}

        <div className="flex items-center gap-2">
          {!sequential && (
            <button
              onClick={onBack}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 rounded-xl border border-border bg-muted px-3 py-1.5 text-sm font-semibold text-muted-foreground transition-all hover:scale-105 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>
          )}
          {isLast ? (
            <button
              onClick={handleSubmitClick}
              disabled={nextDisabled}
              className={`flex items-center gap-1 rounded-xl px-5 py-1.5 text-sm font-bold transition-all hover:scale-105 disabled:cursor-not-allowed ${!nextDisabled ? "shiny-next-btn" : ""}`}
              style={primaryBtnStyle}
            >
              {onFinish ? "Finish" : "Submit"}
            </button>
          ) : (
            <button
              onClick={onNext}
              disabled={nextDisabled}
              className={`flex items-center gap-1 rounded-xl px-5 py-1.5 text-sm font-bold transition-all hover:scale-105 disabled:cursor-not-allowed ${!nextDisabled ? "shiny-next-btn" : ""}`}
              style={primaryBtnStyle}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <QuestionNavigator
        open={navOpen}
        onOpenChange={setNavOpen}
        total={total}
        currentIndex={currentIndex}
        getStatus={getStatus}
        onNavigate={handleNavJump}
      />

      {!onFinish && confirmSubmit && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.45)" }}
          onClick={() => setConfirmSubmit(false)}
        >
          <div
            className="relative mx-4 w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {(unansweredCount > 0 || markedCount > 0) ? (
              <>
                <h2 className="text-lg font-semibold mb-2 text-foreground">Quiz Not Complete</h2>
                <p className="text-sm mb-3 text-muted-foreground">Please resolve the following before submitting:</p>
                <ul className="mb-6 space-y-2">
                  {unansweredCount > 0 && (
                    <li className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                      <span className="font-bold">✗</span>
                      <span><strong>{unansweredCount}</strong> question{unansweredCount > 1 ? "s" : ""} not yet attempted</span>
                    </li>
                  )}
                  {markedCount > 0 && (
                    <li className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
                      <span className="font-bold">🔖</span>
                      <span><strong>{markedCount}</strong> question{markedCount > 1 ? "s" : ""} marked for review</span>
                    </li>
                  )}
                </ul>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmSubmit(false)}
                    className="rounded-xl border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground transition-all hover:scale-105"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setConfirmSubmit(false);
                      setNavOpen(true);
                    }}
                    className="rounded-xl px-4 py-2 text-sm font-semibold transition-all hover:scale-105"
                    style={{ background: "linear-gradient(90deg, #5B9BF8, #2563EB)", color: "#ffffff" }}
                  >
                    Open Review Grid
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold mb-1 text-foreground">Submit Quiz?</h2>
                <p className="text-sm mb-6 text-muted-foreground">Are you sure you want to submit your answers?</p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmSubmit(false)}
                    className="rounded-xl border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground transition-all hover:scale-105"
                  >
                    Review Answers
                  </button>
                  <button
                    onClick={() => { setConfirmSubmit(false); onSubmit(); }}
                    className="rounded-xl px-4 py-2 text-sm font-semibold transition-all hover:scale-105"
                    style={{ background: "linear-gradient(90deg, #5B9BF8, #2563EB)", color: "#ffffff" }}
                  >
                    Submit
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
