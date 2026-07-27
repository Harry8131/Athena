"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Clock, Pencil, Target, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";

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

const SCORE_OPTIONS = [
  { value: 500, label: "500", desc: "Getting started" },
  { value: 505, label: "505", desc: "Above average" },
  { value: 510, label: "510", desc: "Competitive" },
  { value: 515, label: "515", desc: "Top schools" },
  { value: 518, label: "518", desc: "Elite programs" },
  { value: 520, label: "520+", desc: "Top 1%" },
];

// ── Analog Clock ──────────────────────────────────────────────────────────────
const CLOCK_SIZE = 224;
const CX = CLOCK_SIZE / 2;
const CY = CLOCK_SIZE / 2;
const HAND_R = 80;
const NUM_R = 82;

function ClockFace({
  hour, setHour, minute, setMinute, period, setPeriod, onApply, onCancel,
}: {
  hour: string; setHour: (h: string) => void;
  minute: string; setMinute: (m: string) => void;
  period: string; setPeriod: (p: string) => void;
  onApply: () => void; onCancel: () => void;
}) {
  const [mode, setMode] = useState<"hour" | "minute">("hour");
  const hourNum = parseInt(hour);
  const minuteNum = parseInt(minute);
  const angle = mode === "hour" ? (hourNum % 12) * 30 : minuteNum * 6;
  const handX = CX + HAND_R * Math.sin((angle * Math.PI) / 180);
  const handY = CY - HAND_R * Math.cos((angle * Math.PI) / 180);
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minuteMarks = Array.from({ length: 12 }, (_, i) => i * 5);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - CX;
    const y = e.clientY - rect.top - CY;
    const a = Math.atan2(x, -y) * (180 / Math.PI);
    const norm = a < 0 ? a + 360 : a;
    if (mode === "hour") {
      const idx = Math.round(norm / 30) % 12;
      setHour(String(idx === 0 ? 12 : idx).padStart(2, "0"));
      setMode("minute");
    } else {
      setMinute(String(Math.round(norm / 6) % 60).padStart(2, "0"));
    }
  };

  return (
    <div className="p-4" style={{ width: 272 }}>
      <h3 className="text-base font-semibold text-slate-800 mb-2">Select Time</h3>
      <hr className="border-border mb-3" />
      {/* Time boxes + AM/PM */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setMode("hour")}
          className={cn(
            "w-14 h-11 rounded-lg text-xl font-bold text-center transition-all border-2",
            mode === "hour" ? "bg-blue-50 text-blue-600 border-blue-400" : "bg-slate-100 text-slate-500 border-transparent"
          )}
        >{hour}</button>
        <span className="text-2xl font-bold text-slate-400">:</span>
        <button
          onClick={() => setMode("minute")}
          className={cn(
            "w-14 h-11 rounded-lg text-xl font-bold text-center transition-all border-2",
            mode === "minute" ? "bg-blue-50 text-blue-600 border-blue-400" : "bg-slate-100 text-slate-500 border-transparent"
          )}
        >{minute}</button>
        <div className="ml-2 flex flex-col">
          {["AM", "PM"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-2 py-0.5 text-sm font-bold rounded transition-all",
                period === p ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
              )}
            >{p}</button>
          ))}
        </div>
      </div>
      {/* Clock face SVG */}
      <div className="flex justify-center mb-4">
        <svg width={CLOCK_SIZE} height={CLOCK_SIZE} onClick={handleSvgClick} className="cursor-pointer select-none">
          <circle cx={CX} cy={CY} r={CX - 4} fill="#f1f5f9" />
          <line x1={CX} y1={CY} x2={handX} y2={handY} stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
          <circle cx={handX} cy={handY} r={4} fill="#3b82f6" />
          <circle cx={CX} cy={CY} r={5} fill="#3b82f6" />
          {mode === "hour"
            ? hours.map((h) => {
                const a = h * 30;
                const nx = CX + NUM_R * Math.sin((a * Math.PI) / 180);
                const ny = CY - NUM_R * Math.cos((a * Math.PI) / 180);
                const sel = hourNum === h;
                return (
                  <g key={h} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); setHour(String(h).padStart(2, "0")); setMode("minute"); }}>
                    <circle cx={nx} cy={ny} r={18} fill={sel ? "#3b82f6" : "transparent"} />
                    <text x={nx} y={ny} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="600" fill={sel ? "white" : "#475569"}>{String(h).padStart(2, "0")}</text>
                  </g>
                );
              })
            : minuteMarks.map((m) => {
                const a = m * 6;
                const nx = CX + NUM_R * Math.sin((a * Math.PI) / 180);
                const ny = CY - NUM_R * Math.cos((a * Math.PI) / 180);
                const sel = minuteNum === m;
                return (
                  <g key={m} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); setMinute(String(m).padStart(2, "0")); }}>
                    <circle cx={nx} cy={ny} r={18} fill={sel ? "#3b82f6" : "transparent"} />
                    <text x={nx} y={ny} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="600" fill={sel ? "white" : "#475569"}>{String(m).padStart(2, "0")}</text>
                  </g>
                );
              })}
        </svg>
      </div>
      {/* Actions */}
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-semibold text-blue-500 hover:bg-blue-50 rounded-lg transition-all">Cancel</button>
        <button onClick={onApply} className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 rounded-full shadow-sm hover:opacity-90 transition-all">Apply</button>
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${h}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatTimeStr(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return formatTime(h, m);
}

function addHour(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function parse24hTo12h(time: string): { hour: string; minute: string; period: string } {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return { hour: String(hour12).padStart(2, "0"), minute: String(m).padStart(2, "0"), period };
}

function to24h(hour: string, minute: string, period: string): string {
  let h = parseInt(hour);
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${minute}`;
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function ScheduleEditor() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [activeDays, setActiveDays] = useState<Set<DayOfWeek>>(new Set());
  const [selectedHour, setSelectedHour] = useState("08");
  const [selectedMinute, setSelectedMinute] = useState("00");
  const [selectedPeriod, setSelectedPeriod] = useState("AM");
  const [targetScore, setTargetScore] = useState<number>(515);
  const [mcatTestDate, setMcatTestDate] = useState<Date | undefined>(undefined);
  const [timeOpen, setTimeOpen] = useState(false);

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
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }, []);

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      const days = new Set<DayOfWeek>(schedules.map((s) => s.dayOfWeek as DayOfWeek));
      setActiveDays(days);
      if (schedules[0]?.startTime) {
        const parsed = parse24hTo12h(schedules[0].startTime);
        setSelectedHour(parsed.hour);
        setSelectedMinute(parsed.minute);
        setSelectedPeriod(parsed.period);
      }
      setTargetScore(data?.targetScore ?? 515);
      if (data?.mcatTestDate) {
        setMcatTestDate(new Date(`${data.mcatTestDate}T00:00:00`));
      } else {
        setMcatTestDate(undefined);
      }
    }
    setOpen(isOpen);
  };

  const selectedTime = to24h(selectedHour, selectedMinute, selectedPeriod);

  const mutation = useMutation({
    mutationFn: (slots: { dayOfWeek: string; startTime: string; endTime: string }[]) =>
      fetch("/api/profile/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slots,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          targetScore,
          mcatTestDate: mcatTestDate ? format(mcatTestDate, "yyyy-MM-dd") : undefined,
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
    if (activeDays.size === 0) { toast.error("Please select at least one day."); return; }
    const slots = Array.from(activeDays).map((day) => ({
      dayOfWeek: day,
      startTime: selectedTime,
      endTime: addHour(selectedTime),
    }));
    mutation.mutate(slots);
  };

  // Compact summary display
  const activeDayKeys = new Set(schedules.map((s) => s.dayOfWeek));
  const timeLabel = schedules[0] ? formatTimeStr(schedules[0].startTime) : null;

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
          <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Schedule &amp; Goal</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-6 py-2">

              {/* Target Score */}
              <div>
                <div className="mb-3 flex items-center gap-2">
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
                      style={targetScore === opt.value ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" } : undefined}
                    >
                      <span className="text-sm font-bold">{opt.label}</span>
                      <span className="text-[10px] opacity-70">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Test Date — Calendar Popover (same as onboarding) */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#10B981]" />
                  <h4 className="text-sm font-semibold">MCAT Test Date</h4>
                  <span className="text-xs text-muted-foreground">(optional)</span>
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal rounded-xl border border-border bg-background px-4 py-3 text-sm hover:bg-transparent h-auto",
                        !mcatTestDate && "text-muted-foreground"
                      )}
                    >
                      {mcatTestDate ? format(mcatTestDate, "PPP") : <span>mm/dd/yyyy</span>}
                      <Calendar className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-xl" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={mcatTestDate}
                      onSelect={setMcatTestDate}
                      disabled={(date) => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        return date < today;
                      }}
                      autoFocus
                      className="rounded-xl"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Study Days */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#10B981]" />
                  <h4 className="text-sm font-semibold">Study Schedule</h4>
                </div>
                {/* Day circles */}
                <div className="mb-4 flex justify-center gap-2">
                  {DAY_LETTERS.map((day) => {
                    const isActive = activeDays.has(day.key);
                    return (
                      <button
                        key={day.key}
                        onClick={() => toggleDay(day.key)}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all",
                          isActive ? "border-transparent text-white" : "border-border text-muted-foreground hover:border-[#2563EB]/40"
                        )}
                        style={isActive ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" } : undefined}
                      >
                        {day.letter}
                      </button>
                    );
                  })}
                </div>

                {/* Time — Analog Clock Popover (same as onboarding) */}
                <Popover open={timeOpen} onOpenChange={setTimeOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal rounded-xl border border-border bg-background px-4 py-3 text-sm hover:bg-transparent h-auto"
                    >
                      <span className="font-semibold text-foreground">
                        {selectedHour}:{selectedMinute} {selectedPeriod}
                      </span>
                      <Clock className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-2xl shadow-xl" align="start">
                    <ClockFace
                      hour={selectedHour} setHour={setSelectedHour}
                      minute={selectedMinute} setMinute={setSelectedMinute}
                      period={selectedPeriod} setPeriod={setSelectedPeriod}
                      onApply={() => setTimeOpen(false)}
                      onCancel={() => setTimeOpen(false)}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Save button */}
              <button
                onClick={handleSave}
                disabled={mutation.isPending || activeDays.size === 0}
                className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-50"
                style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
              >
                {mutation.isPending ? "Saving..." : "Save Changes"}
              </button>

            </div>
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
                  style={isActive ? { background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" } : undefined}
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
