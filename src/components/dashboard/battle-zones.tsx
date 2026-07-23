"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

type BattleZone = {
  name: string;
  slug: string;
  done: number;
};

const SECTION_META: Record<string, { short: string; full: string; color: string }> = {
  "chem-physics": { short: "C/P", full: "Chem & Physics",      color: "#3b82f6" },
  "cars":         { short: "CARS", full: "Critical Analysis",   color: "#8b5cf6" },
  "bio-biochem":  { short: "B/B", full: "Bio & Biochem",        color: "#10b981" },
  "psych-soc":    { short: "P/S", full: "Psych & Soc",          color: "#f59e0b" },
};

function SectionBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  );
}

export function BattleZones({ zones }: { zones: BattleZone[] }) {
  if (zones.length === 0) {
    return (
      <div className="border bg-card p-5 rounded-2xl">
        <div className="flex items-center gap-2 mb-1">
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Practice Activity
          </h3>
        </div>
        <p className="text-[11px] text-muted-foreground mb-3">
          Correct answers across all sections
        </p>
        <p className="text-sm text-muted-foreground">
          Complete topic quizzes to track your practice activity.
        </p>
      </div>
    );
  }

  const maxDone = Math.max(...zones.map((z) => z.done), 1);
  const total = zones.reduce((sum, z) => sum + z.done, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="border bg-card p-5 rounded-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#10b981]" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Practice Activity
            </h3>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Correct answers across sections · from quizzes
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-black text-foreground tabular-nums">{total.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">total correct</p>
        </div>
      </div>

      {/* Section bars */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        {zones.map((zone) => {
          const pct = Math.round((zone.done / maxDone) * 100);
          const meta = SECTION_META[zone.slug] ?? { short: zone.name, full: zone.name, color: "#10b981" };
          return (
            <div key={zone.slug}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="text-xs font-bold text-foreground">{meta.short}</span>
                </div>
                <span className="text-xs font-bold tabular-nums text-foreground">
                  {zone.done.toLocaleString()}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5 mb-1 pl-3.5">{meta.full}</p>
              <SectionBar pct={pct} color={meta.color} />
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] text-muted-foreground border-t border-border pt-2">
        Bar shows your activity relative to your most-practiced section
      </p>
    </motion.div>
  );
}
