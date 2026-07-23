"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "DASHBOARD" },
  { href: "/progress", label: "PROGRESS" },
  { href: "/review", label: "REVIEW" },
  { href: "/mentor", label: "MENTOR" },
  { href: "/profile", label: "PROFILE" },
  { href: "/learning", label: "LEARN" },
  { href: "/my-learning", label: "EXPLORE" },
];

export function TopNav() {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: queueData } = useQuery<{ queue: { status: string }[] }>({
    queryKey: ["learning-queue-nav"],
    queryFn: () =>
      fetch("/api/learning-queue").then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      }),
    staleTime: 60_000,
  });

  const pendingCount = (queueData?.queue ?? []).filter(
    (q) => q.status !== "completed"
  ).length;

  const isQueueActive = pathname.startsWith("/queue");

  return (
    <>
      <div className="relative z-50 w-full px-4 pt-4">
        <header className="mx-auto max-w-5xl rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-md shadow-sm">
          <div className="flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6 relative">

            {/* athena. logo */}
            <Link
              href="/"
              className="text-xl font-bold leading-none shrink-0 text-slate-900"
              style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
            >
              athena<span className="text-emerald-600">.</span>
            </Link>

            {/* ── Desktop nav (hidden on small/tablet screens) ── */}
            <nav className="hidden lg:flex items-center gap-8">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative py-4 text-xs font-semibold tracking-[0.2em] transition-all hover:scale-105",
                      isActive ? "text-slate-900" : "text-slate-500 hover:text-slate-900"
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-2 left-0 right-0 h-[2px] bg-emerald-600" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right side icons (always visible) ── */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Queue icon */}
              <Link
                href="/queue"
                className="relative flex items-center justify-center transition-all hover:scale-110"
                title="Learning Queue"
              >
                <BookOpen
                  size={18}
                  className={isQueueActive ? "text-emerald-600" : "text-slate-500"}
                />
                {pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </Link>

              {/* Sign Out button — desktop only */}
              <button
                onClick={() => signOut({ redirectUrl: "/" })}
                className="hidden lg:block text-xs font-semibold tracking-[0.2em] transition-all hover:scale-105 cursor-pointer text-slate-500 hover:text-slate-900"
              >
                SIGN OUT
              </button>

              {/* Hamburger button — mobile/tablet only (hidden on lg+) */}
              <button
                className="lg:hidden flex items-center justify-center w-8 h-8 transition-all text-slate-700"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* ── Mobile/Tablet dropdown menu ── */}
      {menuOpen && (
        <div className="lg:hidden fixed top-[4.5rem] left-4 right-4 z-40 rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-md shadow-lg overflow-hidden">
          <nav className="flex flex-col px-4 py-2">
            {navItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-2 py-3 text-xs font-semibold tracking-[0.2em] transition-all border-b border-slate-100 last:border-b-0",
                    isActive ? "text-slate-900" : "text-slate-500"
                  )}
                >
                  {isActive && (
                    <span className="w-1 h-4 rounded-full shrink-0 bg-emerald-600" />
                  )}
                  {item.label}
                </Link>
              );
            })}

            {/* Sign Out inside mobile menu */}
            <button
              onClick={() => { setMenuOpen(false); signOut({ redirectUrl: "/" }); }}
              className="flex items-center gap-3 px-2 py-3 text-xs font-semibold tracking-[0.2em] text-left transition-all text-slate-500"
            >
              SIGN OUT
            </button>
          </nav>
        </div>
      )}
    </>
  );
}