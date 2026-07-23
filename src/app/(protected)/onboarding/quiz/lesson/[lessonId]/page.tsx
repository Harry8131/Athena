"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LessonViewer } from "@/components/lessons/lesson-viewer";
import { ProgressStepper } from "@/components/onboarding/progress-stepper";
import { toast } from "sonner";
import type { LessonContent } from "@/lib/lesson-types";

type Lesson = {
  id: string;
  title: string;
  content: LessonContent;
  estimatedDurationMinutes: number;
};

export default function InlineQuizLessonPage() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/lessons/${params.lessonId}`);
        if (!res.ok) throw new Error("Failed to load lesson");
        const data = await res.json();
        setLesson(data.lesson);
      } catch {
        toast.error("Could not load lesson");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.lessonId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-8">
        <ProgressStepper currentStep="quiz" />
        <div className="w-full max-w-2xl space-y-4">
          <div className="h-8 bg-muted rounded animate-pulse" />
          <div className="h-64 bg-muted rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (!lesson) return null;

  return (
    <div className="onboarding-lesson-page flex flex-col items-center gap-8">
      <style dangerouslySetInnerHTML={{ __html: `
        .onboarding-lesson-page .bg-card {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          border-radius: 1.25rem !important;
        }
        .onboarding-lesson-page button:not([class*="ghost"]) {
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          border: none !important;
          transition: all 0.2s ease !important;
        }
        .onboarding-lesson-page button:not([class*="ghost"]):hover {
          box-shadow: 0 4px 12px rgba(37,99,235,0.30) !important;
        }
        /* Progress bar segments — landing green */
        .onboarding-lesson-page .bg-athena-success {
          background-color: #10B981 !important;
        }
        /* Stepper: current step — landing blue */
        .onboarding-lesson-page .bg-primary {
          background-color: #2563EB !important;
        }
        /* Icon inside the solid-blue button needs white, not blue-on-blue */
        .onboarding-lesson-page button .text-athena-blue {
          color: #ffffff !important;
        }
        /* Empty-state chat sparkle icon — landing green */
        .onboarding-lesson-page .text-athena-blue.opacity-60 {
          color: #10B981 !important;
        }
      `}} />
      <ProgressStepper currentStep="quiz" />
      <div className="w-full max-w-2xl">
        <LessonViewer
          lesson={lesson}
          onComplete={() => router.push("/onboarding/quiz")}
          continueLabel="Back to quiz"
        />
      </div>
    </div>
  );
}
