"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Target, Calendar, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { DAYS } from "@/lib/schedule-utils";

type DayOfWeek = (typeof DAYS)[number]["key"];

const DAY_LETTERS: { key: DayOfWeek; letter: string }[] = [
  { key: "monday", letter: "M" },
  { key: "tuesday", letter: "T" },
  { key: "wednesday", letter: "W" },
  { key: "thursday", letter: "T" },
  { key: "friday", letter: "F" },
  { key: "saturday", letter: "S" },
  { key: "sunday", letter: "S" },
];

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

  const angle = mode === "hour"
    ? (hourNum % 12) * 30
    : minuteNum * 6;

  const handX = CX + HAND_R * Math.sin((angle * Math.PI) / 180);
  const handY = CY - HAND_R * Math.cos((angle * Math.PI) / 180);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - CX;
    const y = e.clientY - rect.top - CY;
    const a = Math.atan2(x, -y) * (180 / Math.PI);
    const norm = a < 0 ? a + 360 : a;
    if (mode === "hour") {
      const idx = Math.round(norm / 30) % 12;
      const h = idx === 0 ? 12 : idx;
      setHour(String(h).padStart(2, "0"));
      setMode("minute");
    } else {
      const m = Math.round(norm / 6) % 60;
      setMinute(String(m).padStart(2, "0"));
    }
  };

  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minuteMarks = Array.from({ length: 12 }, (_, i) => i * 5);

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
        >
          {hour}
        </button>
        <span className="text-2xl font-bold text-slate-400">:</span>
        <button
          onClick={() => setMode("minute")}
          className={cn(
            "w-14 h-11 rounded-lg text-xl font-bold text-center transition-all border-2",
            mode === "minute" ? "bg-blue-50 text-blue-600 border-blue-400" : "bg-slate-100 text-slate-500 border-transparent"
          )}
        >
          {minute}
        </button>
        <div className="ml-2 flex flex-col">
          {["AM", "PM"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-2 py-0.5 text-sm font-bold rounded transition-all",
                period === p ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Clock face */}
      <div className="flex justify-center mb-4">
        <svg
          width={CLOCK_SIZE}
          height={CLOCK_SIZE}
          onClick={handleSvgClick}
          className="cursor-pointer select-none"
        >
          {/* Background circle */}
          <circle cx={CX} cy={CY} r={CX - 4} fill="#f1f5f9" />
          {/* Hand line */}
          <line x1={CX} y1={CY} x2={handX} y2={handY} stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
          {/* Small dot at hand tip */}
          <circle cx={handX} cy={handY} r={4} fill="#3b82f6" />
          {/* Center dot */}
          <circle cx={CX} cy={CY} r={5} fill="#3b82f6" />
          {/* Hour/minute numbers */}
          {mode === "hour"
            ? hours.map((h) => {
                const a = h * 30;
                const nx = CX + NUM_R * Math.sin((a * Math.PI) / 180);
                const ny = CY - NUM_R * Math.cos((a * Math.PI) / 180);
                const sel = hourNum === h;
                return (
                  <g key={h} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); setHour(String(h).padStart(2, "0")); setMode("minute"); }}>
                    <circle cx={nx} cy={ny} r={18} fill={sel ? "#3b82f6" : "transparent"} />
                    <text x={nx} y={ny} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="600" fill={sel ? "white" : "#475569"}>
                      {String(h).padStart(2, "0")}
                    </text>
                  </g>
                );
              })
            : minuteMarks.map((m) => {
                const a = m * 6;
                const nx = CX + NUM_R * Math.sin((a * Math.PI) / 180);
                const ny = CY - NUM_R * Math.cos((a * Math.PI) / 180);
                const sel = minuteNum === m;
                return (
                  <g key={m} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); setMinute(String(m).padStart(2, "00")); }}>
                    <circle cx={nx} cy={ny} r={18} fill={sel ? "#3b82f6" : "transparent"} />
                    <text x={nx} y={ny} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="600" fill={sel ? "white" : "#475569"}>
                      {String(m).padStart(2, "0")}
                    </text>
                  </g>
                );
              })}
        </svg>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-semibold text-blue-500 hover:bg-blue-50 rounded-lg transition-all">
          Cancel
        </button>
        <button onClick={onApply} className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 rounded-full shadow-sm hover:opacity-90 transition-all">
          Apply
        </button>
      </div>
    </div>
  );
}

const DEFAULT_DAYS: DayOfWeek[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

const SCORE_OPTIONS = [
  { value: 500, label: "500", desc: "Getting started" },
  { value: 505, label: "505", desc: "Above average" },
  { value: 510, label: "510", desc: "Competitive" },
  { value: 515, label: "515", desc: "Top schools" },
  { value: 518, label: "518", desc: "Elite programs" },
  { value: 520, label: "520+", desc: "Top 1%" },
];

function addHour(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function getMinTestDate(): string {
  const d = new Date();
  return d.toISOString().split("T")[0];
}

export function DailyTimeSelector() {
  const router = useRouter();
  const [activeDays, setActiveDays] = useState<Set<DayOfWeek>>(
    new Set(DEFAULT_DAYS)
  );
  const [selectedHour, setSelectedHour] = useState<string>("08");
  const [selectedMinute, setSelectedMinute] = useState<string>("00");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("AM");

  const selectedTime = (() => {
    let h = parseInt(selectedHour);
    if (selectedPeriod === "PM" && h !== 12) h += 12;
    if (selectedPeriod === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${selectedMinute}`;
  })();
  const [targetScore, setTargetScore] = useState<number>(515);
  const [mcatTestDate, setMcatTestDate] = useState<Date>();
  const [submitting, setSubmitting] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);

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

  const handleSubmit = async () => {
    if (activeDays.size === 0) {
      toast.error("Please select at least one study day.");
      return;
    }


    const slots = Array.from(activeDays).map((day) => ({
      dayOfWeek: day,
      startTime: selectedTime,
      endTime: addHour(selectedTime),
    }));

    setSubmitting(true);
    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slots,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          targetScore,
          mcatTestDate: mcatTestDate ? format(mcatTestDate, "yyyy-MM-dd") : null,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      toast.success("Goals saved!");
      router.push("/onboarding/complete");
    } catch {
      toast.error("Failed to save. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const skipMutation = useMutation({
    mutationFn: () =>
      fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetScore,
          mcatTestDate: mcatTestDate ? format(mcatTestDate, "yyyy-MM-dd") : undefined,
        }),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      }),
    onSuccess: () => router.push("/onboarding/complete"),
    onError: () => toast.error("Something went wrong. Please try again."),
  });

  const handleSkip = () => skipMutation.mutate();

  return (
    <div className="flex w-full max-w-lg flex-col items-center px-4 py-8">

      {/* Target Score */}
      <div className="mb-8 w-full">
        <div className="mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-[#10B981]" />
          <h2 className="text-lg font-semibold">Target MCAT Score</h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {SCORE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTargetScore(opt.value)}
              className={cn(
                "flex flex-col items-center rounded-xl border px-3 py-3 text-sm transition-all",
                targetScore === opt.value
                  ? "border-blue-600 text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400"
                  : "border-border text-muted-foreground hover:border-foreground/40"
              )}
            >
              <span className="text-base font-bold">{opt.label}</span>
              <span className="text-xs opacity-70">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Test Date */}
      <div className="mb-8 w-full">
        <div className="mb-3 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#10B981]" />
          <h2 className="text-lg font-semibold">MCAT Test Date</h2>
          <span className="text-sm text-muted-foreground">(optional)</span>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-foreground/40 focus:outline-none hover:bg-transparent h-auto",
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
      <div className="mb-6 w-full">
        <div className="mb-3 flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#10B981]" />
          <h2 className="text-lg font-semibold">Study Schedule</h2>
        </div>
        <div className="mb-4 flex gap-2">
          {DAY_LETTERS.map((day) => {
            const isActive = activeDays.has(day.key);
            return (
              <button
                key={day.key}
                onClick={() => toggleDay(day.key)}
                className={cn(
                  "flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 text-xs sm:text-sm font-semibold transition-all",
                  isActive
                    ? "border-blue-600 text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400"
                    : "border-border text-muted-foreground hover:border-foreground/40"
                )}
              >
                {day.letter}
              </button>
            );
          })}
        </div>

        {/* Time Picker — Analog Clock Popover */}
        <Popover open={timeOpen} onOpenChange={setTimeOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-foreground/40 focus:outline-none hover:bg-transparent h-auto"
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


      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={submitting || activeDays.size === 0}
        className="group relative mb-3 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3 sm:py-4 text-sm sm:text-base font-bold text-white transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 shadow-[0_4px_12px_rgba(37,99,235,0.15)] hover:shadow-[0_4px_20px_rgba(37,99,235,0.25)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {/* Shimmer effect */}
        <span
          className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-white/20 transition-transform duration-700 group-hover:translate-x-full"
          aria-hidden="true"
        />
        {submitting ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            <span>Saving...</span>
          </>
        ) : (
          <>
            <span>Start My MCAT Journey</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </>
        )}
      </button>

      <button
        onClick={handleSkip}
        className="group flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-medium text-muted-foreground border border-dashed border-border transition-all duration-200 hover:border-emerald-500/50 hover:text-emerald-600 hover:bg-emerald-50"
        style={{ letterSpacing: "0.03em" }}
      >
        <span>Skip for now</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-60 transition-transform duration-200 group-hover:translate-x-1">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  );
}
