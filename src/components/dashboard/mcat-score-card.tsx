"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import Link from "next/link";

type McatScoreCardProps = {
  composite: number | null;
  cp: number | null;
  cars: number | null;
  bb: number | null;
  ps: number | null;
  target: number | null;
  startComposite: number | null;
};

const SECTIONS = [
  { key: "cp", label: "C/P", full: "Chem/Physics" },
  { key: "cars", label: "CARS", full: "Critical Analysis" },
  { key: "bb", label: "B/B", full: "Bio/Biochem" },
  { key: "ps", label: "P/S", full: "Psych/Soc" },
] as const;

function ScoreBar({ score, min = 118, max = 132 }: { score: number; min?: number; max?: number }) {
  const pct = Math.round(((score - min) / (max - min)) * 100);
  return (
    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: "#10B981" }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  );
}

export function McatScoreCard({
  composite,
  cp,
  cars,
  bb,
  ps,
  target,
  startComposite,
}: McatScoreCardProps) {
  const scores = { cp, cars, bb, ps };
  const hasScores = composite !== null;
  const improvement =
    hasScores && startComposite !== null ? composite! - startComposite : null;

  if (!hasScores) {
    return (
      <div className="border bg-card p-6">
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          MCAT Score
        </h3>
        <p className="mt-4 text-sm text-muted-foreground">
          Complete your first Daily Practice to see your MCAT score.
        </p>
        <Link
          href="/quest"
          className="mt-4 inline-block text-xs font-medium text-primary hover:underline"
        >
          Start today&apos;s practice →
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="border bg-card p-6"
    >
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-0.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            MCAT Score
          </h3>
          {improvement !== null && improvement > 0 && (
            <span className="flex items-center gap-1 text-xs font-medium text-green-500">
              <TrendingUp className="h-3 w-3" />
              +{improvement} from start
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Estimated scores (118–132 per section) · updated after each quest
        </p>
      </div>

      {/* Composite */}
      <div className="mb-5 flex items-baseline gap-3">
        <span className="text-5xl font-bold tabular-nums tracking-tight">
          {composite}
        </span>
        {target && (
          <span className="text-sm text-muted-foreground">
            / {target} target
          </span>
        )}
      </div>

      {/* Section scores 2x2 grid */}
      <div className="grid grid-cols-2 gap-4">
        {SECTIONS.map((s) => {
          const val = scores[s.key];
          return (
            <div key={s.key}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">
                  {s.label}
                </span>
                <span className="text-sm font-bold tabular-nums">
                  {val ?? "—"}
                </span>
              </div>
              {val !== null && <ScoreBar score={val} />}
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[10px] text-muted-foreground">
        Sections scored 118–132 · Composite 472–528
      </p>
    </motion.div>
  );
}
