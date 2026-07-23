"use client";

import { Clock, Target } from "lucide-react";
import { getTopicIcon } from "@/lib/topic-icons";

type TopicHeaderProps = {
  slug: string;
  name: string;
  overview: string;
  estimatedTotalMinutes: number;
  mcatRelevance: { percentageOfTest: number; description: string };
  difficultyDistribution: { easy: number; medium: number; hard: number };
};

export function TopicHeader({ topic }: { topic: TopicHeaderProps }) {
  const Icon = getTopicIcon(topic.slug);
  const total =
    topic.difficultyDistribution.easy +
    topic.difficultyDistribution.medium +
    topic.difficultyDistribution.hard;

  return (
    <div className="p-5 rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
          <Icon className="h-5 w-5 text-[#10B981]" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">{topic.name}</h1>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {topic.overview}
      </p>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{topic.estimatedTotalMinutes} min total</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Target className="h-4 w-4" />
          <span>{topic.mcatRelevance.percentageOfTest}% of MCAT</span>
        </div>
        {total > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex h-1.5 w-24 overflow-hidden rounded-full bg-muted">
              <div className="bg-[#10B981]" style={{ width: `${(topic.difficultyDistribution.easy / total) * 100}%` }} />
              <div className="bg-[#2563EB]" style={{ width: `${(topic.difficultyDistribution.medium / total) * 100}%` }} />
              <div className="bg-red-400" style={{ width: `${(topic.difficultyDistribution.hard / total) * 100}%` }} />
            </div>
            <span className="text-xs text-muted-foreground">difficulty</span>
          </div>
        )}
      </div>
    </div>
  );
}
