"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BookOpen, ListTodo } from "lucide-react";

export function LessonPreferenceModal({
  open,
  onSelect,
}: {
  open: boolean;
  onSelect: (preference: "view_now" | "queue_for_later") => void;
}) {
  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md pref-modal-content" onInteractOutside={(e) => e.preventDefault()}>
        <style dangerouslySetInnerHTML={{ __html: `
          /* Dialog Content override */
          .pref-modal-content {
            background: var(--card) !important;
            border: 1px solid var(--border) !important;
            box-shadow: 0 16px 40px rgba(0, 0, 0, 0.15) !important;
            color: var(--foreground) !important;
            border-radius: 16px !important;
          }
          .pref-modal-content h2 {
            color: var(--foreground) !important;
            font-size: 1.25rem !important;
            font-weight: 700 !important;
          }
          .pref-modal-content p {
            color: var(--muted-foreground) !important;
            font-size: 0.875rem !important;
            line-height: 1.45 !important;
          }
          /* Close icon */
          .pref-modal-content button[class*="absolute"] {
            color: var(--muted-foreground) !important;
            transition: color 0.2s !important;
          }
          .pref-modal-content button[class*="absolute"]:hover {
            color: var(--foreground) !important;
          }
          /* Option buttons */
          .pref-opt-btn {
            background: var(--muted) !important;
            border: 1.5px solid var(--border) !important;
            border-radius: 12px !important;
            color: var(--foreground) !important;
            transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important;
          }
          .pref-opt-btn:hover {
            background: rgba(104, 178, 152, 0.08) !important;
            transform: translateY(-2px) !important;
            border-color: rgba(104, 178, 152, 0.5) !important;
            box-shadow: 0 8px 20px rgba(104, 178, 152, 0.12) !important;
          }
          .pref-opt-btn span.font-semibold {
            color: var(--foreground) !important;
            font-size: 0.95rem !important;
          }
          .pref-opt-btn span.text-muted-foreground {
            color: var(--muted-foreground) !important;
          }
        `}} />
        <DialogHeader>
          <DialogTitle>How would you like to learn?</DialogTitle>
          <DialogDescription>
            When you get a question wrong, we create an interactive lesson
            to help you understand the concept. How would you like to
            handle these?
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <Button
            variant="outline"
            className="h-auto flex-col gap-2 p-4 pref-opt-btn"
            onClick={() => onSelect("view_now")}
          >
            <BookOpen className="h-6 w-6 text-emerald-400" />
            <span className="font-semibold">View now</span>
            <span className="text-xs text-muted-foreground">
              Learn the concept immediately
            </span>
          </Button>
          <Button
            variant="outline"
            className="h-auto flex-col gap-2 p-4 pref-opt-btn"
            onClick={() => onSelect("queue_for_later")}
          >
            <ListTodo className="h-6 w-6 text-emerald-400" />
            <span className="font-semibold">Queue for later</span>
            <span className="text-xs text-muted-foreground">
              Finish the quiz first, learn after
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
