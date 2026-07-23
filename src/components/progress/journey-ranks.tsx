"use client";

import { TIERS } from "@/lib/ranks";
import { cn } from "@/lib/utils";

export function JourneyRanks({ totalXp }: { totalXp: number }) {
  return (
    <div className="border bg-card p-5">
      <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Tier Journey
      </h2>
      <div className="space-y-0">
        {TIERS.map((tier) => {
          const unlocked = totalXp >= tier.xpThreshold;
          return (
            <div
              key={tier.name}
              className={cn(
                "flex items-center justify-between border-b border-border/40 py-3 last:border-0 transition-opacity",
                unlocked ? "opacity-100" : "opacity-40"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{tier.emoji}</span>
                <span className={cn("text-sm font-bold", unlocked ? "text-foreground" : "text-muted-foreground")}>
                  {tier.name}
                </span>
              </div>
              <span className={cn("text-sm tabular-nums", unlocked ? "text-foreground font-medium" : "text-muted-foreground")}>
                {tier.xpThreshold.toLocaleString()} XP
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
