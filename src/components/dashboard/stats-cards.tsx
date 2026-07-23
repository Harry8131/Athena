"use client";

export function StatsCards({
  targetScore,
  currentComposite,
}: {
  targetScore: number | null;
  currentComposite: number | null;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="border bg-card p-4">
        <p className="text-2xl font-bold tabular-nums">
          {currentComposite ?? "\u2014"}
        </p>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Current
        </p>
      </div>
      <div className="border bg-card p-4">
        <p className="text-2xl font-bold tabular-nums">
          {targetScore ?? "\u2014"}
        </p>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Target
        </p>
      </div>
    </div>
  );
}
