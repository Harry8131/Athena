"use client";

import Link from "next/link";
import { Clock } from "lucide-react";

type SubtopicCardProps = {
  slug: string;
  name: string;
  difficulty: string;
  estimatedMinutes: number;
  description: string;
};

const difficultyColors: Record<string, string> = {
  easy: "#10B981",
  medium: "#2563EB",
  hard: "rgba(239,68,68,0.85)",
};

export function SubtopicCard({
  subtopic,
  topicSlug,
}: {
  subtopic: SubtopicCardProps;
  topicSlug: string;
}) {
  return (
    <Link href={`/learning/${topicSlug}/${subtopic.slug}`} className="block h-full">
      <div className="group p-4 rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:border-blue-200/70 cursor-pointer h-full">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-sm font-bold text-foreground leading-tight">{subtopic.name}</h3>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize text-white"
            style={{ background: difficultyColors[subtopic.difficulty] ?? difficultyColors.medium }}
          >
            {subtopic.difficulty}
          </span>
        </div>
        <p className="text-xs line-clamp-2 mb-3 text-muted-foreground">
          {subtopic.description}
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{subtopic.estimatedMinutes} min</span>
        </div>
      </div>
    </Link>
  );
}
