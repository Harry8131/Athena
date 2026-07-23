"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { LessonViewer } from "@/components/lessons/lesson-viewer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { LessonContent } from "@/lib/lesson-types";

type Lesson = {
  id: string;
  title: string;
  content: LessonContent;
  estimatedDurationMinutes: number;
};

export default function LessonPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();

  const { data, isLoading, isError } = useQuery<{ lesson: Lesson }>({
    queryKey: ["lesson", params.lessonId],
    queryFn: () =>
      fetch(`/api/lessons/${params.lessonId}`).then((r) => {
        if (!r.ok) throw new Error("Failed to load lesson");
        return r.json();
      }),
    staleTime: 10 * 60_000,
  });

  useEffect(() => {
    if (isError) toast.error("Could not load lesson");
  }, [isError]);

  if (isLoading) {
    return (
      <div className="relative min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-background">
        <div className="relative z-10 max-w-6xl w-full px-6 space-y-4">
          <div className="h-8 bg-muted rounded animate-pulse w-48" />
          <div className="h-64 bg-muted border border-border rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data?.lesson) return null;

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] queue-lesson-page text-foreground">
      <style dangerouslySetInnerHTML={{ __html: `
        .queue-lesson-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }
        .queue-lesson-page .bg-card {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          border-radius: 1.25rem !important;
        }
        .queue-lesson-page button:not([class*="ghost"]),
        .queue-lesson-page .btn-primary {
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          border-radius: 0.75rem !important;
          border: none !important;
          transition: all 0.2s ease !important;
        }
        .queue-lesson-page button:not([class*="ghost"]):hover,
        .queue-lesson-page .btn-primary:hover {
          box-shadow: 0 4px 12px rgba(37,99,235,0.30) !important;
        }
        .queue-lesson-page button[class*="ghost"] {
          color: var(--foreground) !important;
        }
        .queue-lesson-page button[class*="ghost"]:hover {
          background-color: var(--muted) !important;
        }
        .queue-lesson-page .text-muted-foreground {
          color: var(--muted-foreground) !important;
        }
        /* Convert green accents (walkthrough icons, complete card) to landing blue */
        .queue-lesson-page .bg-athena-success {
          background-color: #10B981 !important;
        }
        .queue-lesson-page .text-athena-blue,
        .queue-lesson-page .text-athena-success {
          color: #2563EB !important;
        }
        /* Icons inside the solid-blue buttons need white, not blue-on-blue */
        .queue-lesson-page button .text-athena-blue {
          color: #ffffff !important;
        }
        /* Empty-state chat sparkle icon stays green */
        .queue-lesson-page .text-athena-blue.opacity-60 {
          color: #10B981 !important;
        }
        .queue-lesson-page .bg-athena-blue\\/10 {
          background-color: rgba(37,99,235,0.10) !important;
        }
        .queue-lesson-page .border-l-athena-blue\\/30 {
          border-left-color: rgba(37,99,235,0.30) !important;
        }
        .queue-lesson-page .border-athena-success\\/30 {
          border-color: rgba(37,99,235,0.30) !important;
        }
        .queue-lesson-page .bg-athena-success\\/5 {
          background-color: rgba(37,99,235,0.05) !important;
        }
      `}} />

      <div className="relative z-10">
        <div className="relative z-20 mx-auto max-w-6xl p-6">
          <Button
            variant="ghost"
            size="sm"
            className="mb-6"
            onClick={() => router.push("/queue")}
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Back to queue
          </Button>
          <LessonViewer
            lesson={data.lesson}
            onComplete={() => {
              toast.success("Lesson completed!");
              router.push("/queue");
            }}
            continueLabel="Back to queue"
          />
        </div>
      </div>
    </div>
  );
}