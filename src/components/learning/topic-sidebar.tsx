"use client";

import Link from "next/link";
import { getTopicIcon } from "@/lib/topic-icons";

type Topic = {
  slug: string;
  name: string;
  subject: string;
};

const SUBJECT_LABELS: Record<string, string> = {
  cp: "Chem/Phys",
  cars: "CARS",
  bb: "Bio/Biochem",
  ps: "Psych/Soc",
  math: "Math",
  "reading-writing": "Reading & Writing",
};

export function TopicSidebar({
  topics,
  activeSlug,
}: {
  topics: Topic[];
  activeSlug: string;
}) {
  const subjects = [...new Set(topics.map((t) => t.subject))];

  return (
    <nav className="w-full md:w-56 md:shrink-0 space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
      {subjects.map((subject) => (
        <div key={subject}>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {SUBJECT_LABELS[subject] ?? subject}
          </p>
          <div className="space-y-1">
            {topics
              .filter((t) => t.subject === subject)
              .map((topic) => {
                const isActive = topic.slug === activeSlug;
                const Icon = getTopicIcon(topic.slug);
                return (
                  <Link
                    key={topic.slug}
                    href={`/learning/${topic.slug}`}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all"
                    style={
                      isActive
                        ? {
                            background: "rgba(16,185,129,0.10)",
                            color: "#10B981",
                            border: "1px solid rgba(16,185,129,0.35)",
                          }
                        : {
                            color: "var(--muted-foreground)",
                            border: "1px solid transparent",
                          }
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{topic.name}</span>
                  </Link>
                );
              })}
          </div>
        </div>
      ))}
    </nav>
  );
}
