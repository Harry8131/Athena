"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ProfileNameEditor } from "@/components/profile/profile-name-editor";
import { ProfileStreak } from "@/components/profile/profile-streak";
import { ScheduleEditor } from "@/components/profile/schedule-editor";
import { ProfileSubscription } from "@/components/profile/profile-subscription";

type StreakDay = { day: string; completed: boolean; isPast: boolean };

function getOrdinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

type ProfileData = {
  user: {
    displayName: string | null;
    avatarUrl: string | null;
    createdAt: string;
    targetScore: number | null;
    bestStreak: number;
  } | null;
  questsCompleted: number;
  totalQuestions: number;
  totalTimeSeconds: number;
  accuracy: number;
  streak: number;
  bestStreak: number;
  composite: number | null;
  percentile: number | null;
  practiceTestsTaken: number;
  weeklyStreakDays: StreakDay[];
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: userData, loading: userLoading } = useCurrentUser();
  const readyToLoad = !userLoading && !!userData && userData.user.onboardingCompleted;

  const { data, isLoading: profileLoading, isError } = useQuery<ProfileData>({
    queryKey: ["profile"],
    queryFn: () => fetch("/api/profile").then((r) => { if (!r.ok) throw new Error("Failed to load"); return r.json(); }),
    staleTime: 2 * 60_000,
    enabled: readyToLoad,
  });

  useEffect(() => {
    if (!userLoading && userData && !userData.user.onboardingCompleted) router.replace("/onboarding");
  }, [userData, userLoading, router]);

  useEffect(() => { if (isError) toast.error("Failed to load profile data"); }, [isError]);

  const loading = userLoading || profileLoading;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-6 py-10 space-y-5">
          <div className="h-36 rounded-2xl border border-border bg-muted animate-pulse" />
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl border border-border bg-muted animate-pulse" />)}
          </div>
          <div className="h-48 rounded-2xl border border-border bg-muted animate-pulse" />
          <div className="grid grid-cols-2 gap-4">
            {[1,2].map(i => <div key={i} className="h-32 rounded-2xl border border-border bg-muted animate-pulse" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!data || !data.user) return null;

  const {
    user, questsCompleted, totalQuestions, totalTimeSeconds,
    accuracy, streak, bestStreak, composite, percentile, practiceTestsTaken, weeklyStreakDays,
  } = data;

  return (
    <div className="profile-page relative min-h-screen">
      <style dangerouslySetInnerHTML={{ __html: `
        .profile-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }

        /* ── Page header ── */
        .profile-page .pf-label {
          color: var(--muted-foreground) !important;
          letter-spacing: 0.12em !important;
        }
        .profile-page h1 {
          color: var(--foreground) !important;
        }

        /* ── Panel (used everywhere) ── */
        .pf-panel {
          background: var(--card) !important;
          border: 1px solid var(--border) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05) !important;
          border-radius: 1rem !important;
          color: var(--foreground) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .pf-panel:hover {
          border-color: rgba(104,178,152,0.35) !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08) !important;
          transform: translateY(-2px) !important;
        }

        /* ── Hero header ── */
        .profile-page .pf-join-date,
        .profile-page .pf-tier-line {
          color: var(--muted-foreground) !important;
        }

        /* ── Panel section headings ── */
        .profile-page .pf-section-heading {
          color: var(--muted-foreground) !important;
        }

        /* ── Stat numbers ── */
        .profile-page .pf-stat-value {
          color: var(--foreground) !important;
        }
        .profile-page .pf-stat-label {
          color: var(--muted-foreground) !important;
        }

        /* ── MCAT composite bar ── */
        .profile-page .pf-composite-score { color: var(--foreground) !important; }
        .profile-page .pf-composite-denom,
        .profile-page .pf-composite-target { color: var(--muted-foreground) !important; }
        .profile-page .pf-bar-track {
          background: var(--muted) !important;
          border-radius: 999px !important;
          overflow: hidden !important;
        }

        /* ── Right sidebar panels ── */
        .pf-panel .pf-panel-heading { color: var(--muted-foreground) !important; }
        .pf-panel .pf-q-count { color: var(--foreground) !important; }
        .pf-panel .pf-q-sub { color: var(--muted-foreground) !important; }

        /* ── ScheduleEditor panel ── */
        .pf-schedule-wrap > div {
          background: var(--card) !important;
          border: 1px solid var(--border) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05) !important;
          border-radius: 1rem !important;
          color: var(--foreground) !important;
          padding: 12px !important;
        }
        .pf-schedule-wrap h3 { color: var(--muted-foreground) !important; }
        .pf-schedule-wrap button { color: var(--muted-foreground) !important; }
        .pf-schedule-wrap button:hover { color: var(--foreground) !important; }
        .pf-schedule-wrap .text-muted-foreground { color: var(--muted-foreground) !important; }
        /* Day time label */
        .pf-schedule-wrap svg { color: #10B981 !important; }

        /* ── QuestStreak card (embedded, no double-border) ── */
        .pf-streak-wrap .border.bg-card,
        .pf-streak-wrap > div > div.border {
          background: transparent !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        /* Hide redundant inner QuestStreak header and reduce spacing */
        .pf-streak-wrap .border.bg-card > div:first-child,
        .pf-streak-wrap > div > div.border > div:first-child {
          display: none !important;
        }
        .pf-streak-wrap .space-y-4 > * + * {
          margin-top: 0.5rem !important;
        }

        /* Streak labels */
        .pf-streak-wrap .text-muted-foreground {
          color: var(--muted-foreground) !important;
        }
        .pf-streak-wrap p.text-2xl {
          color: var(--foreground) !important;
        }

        /* ProfileNameEditor input */
        .profile-page input[type="text"] {
          background: transparent !important;
          color: var(--foreground) !important;
          border-color: var(--border) !important;
        }
        .profile-page input[type="text"]::placeholder {
          color: var(--muted-foreground) !important;
        }
      `}} />

      <div className="relative z-10 p-3 pt-4">
        <div className="mx-auto max-w-5xl">

          {/* Page title */}
          <div className="mb-2">
            <p className="pf-label text-xs font-semibold uppercase tracking-widest">Profile</p>
            <h1 className="text-2xl font-bold tracking-tight mt-0.5">Student Profile</h1>
          </div>

          <div className="grid grid-cols-1 gap-2 lg:grid-cols-[1fr_280px]">

            {/* ── LEFT COLUMN ── */}
            <div className="space-y-2">

              {/* Hero header card */}
              <div className="pf-panel p-3.5 flex items-start gap-3">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt="Profile"
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xl font-bold text-muted-foreground">
                    {(user.displayName?.trim().charAt(0) || "M").toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <ProfileNameEditor displayName={user.displayName} />
                  <p className="pf-join-date text-sm mt-1">Studying since {formatDate(user.createdAt)}</p>
                  {percentile && (
                    <p className="pf-tier-line text-sm mt-0.5">
                      {getOrdinal(percentile)} percentile · {composite} / 528
                    </p>
                  )}
                </div>
              </div>

              {/* Stats grid card */}
              <div className="pf-panel p-3.5">
                <p className="pf-section-heading text-xs font-semibold uppercase tracking-widest mb-1.5">Overview</p>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
                  {[
                    { label: "Quests Done", value: questsCompleted },
                    { label: "Total Time", value: formatTime(totalTimeSeconds) },
                    { label: "Longest Run", value: `${bestStreak} days` },
                    { label: "Accuracy", value: `${accuracy}%` },
                  ].map((s) => (
                    <div key={s.label}>
                      <p className="pf-stat-value text-2xl font-bold">{s.value}</p>
                      <p className="pf-stat-label text-xs font-semibold uppercase tracking-wider mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weekly streak card */}
              <div className="pf-panel p-3.5">
                <p className="pf-section-heading text-xs font-semibold uppercase tracking-widest mb-1.5">Consistency</p>
                <div className="pf-streak-wrap">
                  <ProfileStreak
                    streak={streak}
                    bestStreak={bestStreak}
                    weeklyStreakDays={weeklyStreakDays}
                  />
                </div>
              </div>

              {/* MCAT Score + XP progress card — only shown when a score exists */}
              {composite && (
                <div className="pf-panel p-3.5 space-y-2.5">
                  <div>
                    <h3 className="pf-section-heading text-xs font-semibold uppercase tracking-wider mb-1">MCAT Composite</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="pf-composite-score text-3xl font-bold">{composite}</span>
                      <span className="pf-composite-denom text-sm">/ 528</span>
                      {user.targetScore && (
                        <span className="pf-composite-target ml-auto text-sm">Target: {user.targetScore}</span>
                      )}
                    </div>
                    <div className="pf-bar-track mt-1.5 h-2 w-full">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: "#10B981" }}
                        initial={{ width: 0 }}
                        animate={{
                          width: `${user.targetScore
                            ? Math.min(Math.round(((composite - 472) / (user.targetScore - 472)) * 100), 100)
                            : Math.round(((composite - 472) / (528 - 472)) * 100)}%`,
                        }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* ── RIGHT COLUMN ── */}
            <div className="space-y-2 lg:pt-0">

              {/* Subscription & Billing Card */}
              <ProfileSubscription
                subscriptionStatus={userData?.user?.subscriptionStatus}
                trialStartedAt={userData?.user?.trialStartedAt}
                stripeCustomerId={userData?.user?.stripeCustomerId}
              />

              {/* Schedule Editor — CSS forces dark glass */}
              <div className="pf-schedule-wrap">
                <ScheduleEditor />
              </div>

              {/* Percentile */}
              {percentile && (
                <div className="pf-panel p-3">
                  <h3 className="pf-panel-heading text-xs font-semibold uppercase tracking-wider">Percentile</h3>
                  <p className="pf-q-count mt-1 text-3xl font-bold">{getOrdinal(percentile)}</p>
                  <p className="pf-q-sub text-xs mt-0.5">based on your MCAT composite score</p>
                </div>
              )}

              {/* Questions answered */}
              <div className="pf-panel p-3">
                <h3 className="pf-panel-heading text-xs font-semibold uppercase tracking-wider">Questions Answered</h3>
                <p className="pf-q-count mt-1 text-3xl font-bold">{totalQuestions.toLocaleString()}</p>
                <p className="pf-q-sub text-xs mt-0.5">across all quests</p>
              </div>

              {/* Practice tests taken */}
              <div className="pf-panel p-3">
                <h3 className="pf-panel-heading text-xs font-semibold uppercase tracking-wider">Practice Tests Taken</h3>
                <p className="pf-q-count mt-1 text-3xl font-bold">{practiceTestsTaken}</p>
                <p className="pf-q-sub text-xs mt-0.5">full-length MCAT practice tests</p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
