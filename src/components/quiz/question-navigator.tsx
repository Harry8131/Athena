"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { QuestionStatus } from "./types";

type QuestionNavigatorProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  currentIndex: number;
  getStatus: (index: number) => QuestionStatus;
  onNavigate: (index: number) => void;
};

const statusStyles: Record<QuestionStatus, React.CSSProperties> = {
  unanswered: { background: "var(--muted)", color: "var(--muted-foreground)" },
  answered: { background: "linear-gradient(90deg, #10B981, #059669)", color: "#ffffff" },
  marked: { background: "linear-gradient(90deg, var(--athena-blue), var(--athena-blue-light, #2563EB))", color: "#ffffff" },
};

export function QuestionNavigator({
  open,
  onOpenChange,
  total,
  currentIndex,
  getStatus,
  onNavigate,
}: QuestionNavigatorProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <style dangerouslySetInnerHTML={{ __html: `
          .nav-scroll-container::-webkit-scrollbar {
            width: 4px;
          }
          .nav-scroll-container::-webkit-scrollbar-thumb {
            background: rgba(37,99,235,0.25);
            border-radius: 99px;
          }
        `}} />
        <DialogHeader>
          <DialogTitle>Question Navigator</DialogTitle>
        </DialogHeader>
        <div className="nav-scroll-container max-h-[50vh] overflow-y-auto px-2 -mx-2 pb-2">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-2 sm:gap-2.5 p-1">
            {Array.from({ length: total }, (_, i) => {
              const status = getStatus(i);
              return (
                <button
                  key={i}
                  onClick={() => onNavigate(i)}
                  className={cn(
                    "flex aspect-square w-full items-center justify-center rounded-lg text-xs sm:text-sm font-semibold shadow-sm transition-all hover:opacity-85",
                    i === currentIndex && "ring-2 ring-ring ring-offset-1 ring-offset-background"
                  )}
                  style={statusStyles[status]}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded" style={statusStyles.unanswered} />
            Unanswered
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded" style={statusStyles.answered} />
            Answered
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded" style={statusStyles.marked} />
            Marked
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
