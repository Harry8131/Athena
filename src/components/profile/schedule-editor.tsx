"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Clock, Pencil, Target, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type ScheduleSlot = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  isActive: boolean;
};

const DAY_LETTERS: { key: DayOfWeek; letter: string }[] = [
  { key: "monday", letter: "M" },
  { key: "tuesday", letter: "T" },
  { key: "wednesday", letter: "W" },
  { key: "thursday", letter: "T" },
  { key: "friday", letter: "F" },
  { key: "saturday", letter: "S" },
  { key: "sunday", letter: "S" },
];

function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${h}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatTimeStr(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return formatTime(h, m);
}

function generateTimeOptions(): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 15, 30, 45]) {
      const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      options.push({ value, label: formatTime(h, m) });
    }
  }
  return options;
}

const TIME_OPTIONS = generateTimeOptions();

const SCORE_OPTIONS = [
  { value: 500, label: "500", desc: "Getting started" },
  { value: 505, label: "505", desc: "Above average" },
  { value: 510, label: "510", desc: "Competitive" },
  { value: 515, label: "515", desc: "Top schools" },
  { value: 518, label: "518", desc: "Elite programs" },
  { value: 520, label: "520+", desc: "Top 1%" },
];

function getMinTestDate(): string {
  return new Date().toISOString().split("T")[0];
}

function addHour(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function ScheduleEditor() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [activeDays, setActiveDays] = useState<Set<DayOfWeek>>(new Set());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [targetScore, setTargetScore] = useState<number>(515);
  const [mcatTestDate, setMcatTestDate] = useState<string>("");

  const { data, isLoading } = useQuery<{
    schedules: ScheduleSlot[];
    targetScore: number | null;
    mcatTestDate: string | null;
  }>({
    queryKey: ["profile-schedule"],
    queryFn: () =>
      fetch("/api/profile/schedule").then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      }),
    staleTime: 5 * 60_000,
  });

  const schedules = data?.schedules ?? [];

  const toggleDay = useCallback((day: DayOfWeek) => {
    setActiveDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) {
        next.delete(day);
      } else {
        next.add(day);
      }
      return next;
    });
  }, []);

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      // Initialize editor state from current schedule / goal
      const days = new Set<DayOfWeek>(
        schedules.map((s) => s.dayOfWeek as DayOfWeek)
      );
      setActiveDays(days);
      setSelectedTime(schedules[0]?.startTime ?? null);
      setTargetScore(data?.targetScore ?? 515);
      setMcatTestDate(data?.mcatTestDate ?? "");
    }
    setOpen(isOpen);
  };

  const mutation = useMutation({
    mutationFn: (slots: { dayOfWeek: string; startTime: string; endTime: string }[]) =>
      fetch("/api/profile/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slots,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          targetScore,
          mcatTestDate: mcatTestDate || undefined,
        }),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed to save");
        return r.json();
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile-schedule"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("Goals updated!");
      setOpen(false);
    },
    onError: () => {
      toast.error("Failed to update schedule");
    },
  });

  const handleSave = () => {
    if (activeDays.size === 0) {
      toast.error("Please select at least one day.");
      return;
    }
    if (!selectedTime) {
      toast.error("Please select a time.");
      return;
    }
    const slots = Array.from(activeDays).map((day) => ({
      dayOfWeek: day,
      startTime: selectedTime,
      endTime: addHour(selectedTime),
    }));
    mutation.mutate(slots);
  };

  // Compact summary display
  const activeDayKeys = new Set(schedules.map((s) => s.dayOfWeek));
  const timeLabel = schedules[0]
    ? formatTimeStr(schedules[0].startTime)
    : null;

  return (
    <div id="mcat-goal" className="border bg-card p-4 scroll-mt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Study Schedule &amp; MCAT Goal
        </h3>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <button className="text-[#10B981] hover:opacity-75">
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Schedule &amp; Goal</DialogTitle>
            </DialogHeader>

            {/* Target Score */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Target className="h-4 w-4 text-[#10B981]" />
                <h4 className="text-sm font-semibold">Target MCAT Score</h4>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SCORE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTargetScore(opt.value)}
                    className={cn(
                      "flex flex-col items-center rounded-xl border px-2 py-2 text-sm transition-all",
                      targetScore === opt.value
                        ? "border-transparent text-white"
                        : "border-border text-muted-foreground hover:border-[#2563EB]/40"
                    )}
                    style={
                      targetScore === opt.value
                        ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" }
                        : undefined
                    }
                  >
                    <span className="text-sm font-bold">{opt.label}</span>
                    <span className="text-[10px] opacity-70">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Test Date */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#10B981]" />
                <h4 className="text-sm font-semibold">MCAT Test Date</h4>
                <span className="text-xs text-muted-foreground">(optional)</span>
              </div>
              <input
                type="date"
                min={getMinTestDate()}
                value={mcatTestDate}
                onChange={(e) => setMcatTestDate(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-foreground/40 focus:outline-none"
              />
            </div>

            {/* Day circles */}
            <div className="flex justify-center gap-2">
              {DAY_LETTERS.map((day) => {
                const isActive = activeDays.has(day.key);
                return (
                  <button
                    key={day.key}
                    onClick={() => toggleDay(day.key)}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all",
                      isActive
                        ? "border-transparent text-white"
                        : "border-border text-muted-foreground hover:border-[#2563EB]/40"
                    )}
                    style={isActive ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" } : undefined}
                  >
                    {day.letter}
                  </button>
                );
              })}
            </div>

            {/* Time grid */}
            <div className="max-h-60 overflow-y-auto overscroll-contain">
              <div className="grid grid-cols-3 gap-2">
                {TIME_OPTIONS.map((time) => {
                  const isSelected = selectedTime === time.value;
                  return (
                    <button
                      key={time.value}
                      onClick={() => setSelectedTime(time.value)}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                        isSelected
                          ? "border-transparent text-white"
                          : "border-border text-muted-foreground hover:border-[#2563EB]/40"
                      )}
                      style={isSelected ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" } : undefined}
                    >
                      {time.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save button */}
            <button
              onClick={handleSave}
              disabled={mutation.isPending || activeDays.size === 0 || !selectedTime}
              className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
            >
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Compact schedule display */}
      {isLoading ? (
        <div className="mt-3 h-10 animate-pulse bg-muted" />
      ) : schedules.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No schedule set</p>
      ) : (
        <div className="mt-3">
          <div className="flex gap-1.5">
            {DAY_LETTERS.map((day) => {
              const isActive = activeDayKeys.has(day.key);
              return (
                <div
                  key={day.key}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                    isActive ? "text-white" : "text-muted-foreground/30"
                  )}
                  style={
                    isActive
                      ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" }
                      : undefined
                  }
                >
                  {day.letter}
                </div>
              );
            })}
          </div>
          {timeLabel && (
            <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-[#10B981]" />
              {timeLabel}
            </div>
          )}
        </div>
      )}

      {/* Goal summary */}
      {(data?.targetScore || data?.mcatTestDate) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-2.5 text-sm text-muted-foreground">
          {data?.targetScore && (
            <span className="flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-[#10B981]" />
              Target: {data.targetScore}
            </span>
          )}
          {data?.mcatTestDate && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#10B981]" />
              {new Date(`${data.mcatTestDate}T00:00:00`).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
