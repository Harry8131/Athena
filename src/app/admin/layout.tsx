"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, BookOpen, Home, Users, LogOut, ChevronRight, Layers, LogIn, Menu, X } from "lucide-react";
import { useClerk } from "@clerk/nextjs";
import { useCurrentUser } from "@/hooks/use-current-user";

const NAV = [
  { href: "/admin", label: "Overview", icon: Home },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/questions", label: "Questions", icon: BookOpen },
  { href: "/admin/topics", label: "Topics", icon: Layers },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { signOut } = useClerk();
  const { data: userData } = useCurrentUser();
  const appHref = userData?.user.onboardingCompleted ? "/dashboard" : "/onboarding";

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => {
        if (r.ok) { setAuthorized(true); return; }
        router.replace("/dashboard");
      })
      .catch(() => router.replace("/dashboard"));
  }, [router]);

  const bgGradient = { background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" };

  if (authorized === null) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row" style={bgGradient}>
        {/* Mobile Header Skeleton */}
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-muted animate-pulse" />
            <div className="space-y-1.5">
              <div className="h-3 w-16 bg-muted rounded animate-pulse" />
              <div className="h-2.5 w-20 bg-muted rounded animate-pulse" />
            </div>
          </div>
          <div className="w-6 h-6 bg-muted rounded animate-pulse" />
        </div>

        {/* Sidebar skeleton */}
        <aside className="hidden md:flex w-60 shrink-0 bg-white border-r border-[#E5E7EB] flex-col">
          <div className="p-6 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-muted animate-pulse" />
              <div className="space-y-1.5">
                <div className="h-3 w-16 bg-muted rounded animate-pulse" />
                <div className="h-2.5 w-20 bg-muted rounded animate-pulse" />
              </div>
            </div>
          </div>
          <nav className="flex-1 p-4 flex flex-col space-y-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-9 w-full bg-muted rounded-lg animate-pulse" />
            ))}
          </nav>
          <div className="p-4 border-t border-[#E5E7EB]">
            <div className="h-9 bg-muted rounded-lg animate-pulse" />
          </div>
        </aside>
        {/* Main content skeleton */}
        <main className="flex-1 p-4 md:p-8 space-y-4 overflow-auto">
          <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
          <div className="h-64 bg-muted rounded-xl animate-pulse" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row" style={bgGradient}>
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-[#E5E7EB] shrink-0">
        <div className="flex flex-col gap-0.5">
          <p
            className="text-xl font-bold leading-none text-foreground"
            style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
          >
            athena<span className="text-emerald-600">.</span>
          </p>
          <p className="text-muted-foreground text-xs">Admin Panel</p>
        </div>
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Slide-in on mobile) */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white flex flex-col border-r border-[#E5E7EB] transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:w-60 shrink-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 md:p-6 border-b border-[#E5E7EB] flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <p
              className="text-xl font-bold leading-none text-foreground"
              style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
            >
              athena<span className="text-emerald-600">.</span>
            </p>
            <p className="text-muted-foreground text-xs">Admin Panel</p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-muted-foreground hover:text-foreground transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 flex flex-col space-y-1 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all shrink-0 ${
                  active
                    ? "bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/25"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                {label}
                {active && <ChevronRight size={14} className="ml-auto shrink-0" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-2.5 px-1 pb-3">
            {userData?.user.avatarUrl ? (
              <img
                src={userData.user.avatarUrl}
                alt="Profile"
                className="h-8 w-8 shrink-0 rounded-full border border-[#E5E7EB] object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-muted text-xs font-bold text-muted-foreground">
                {(userData?.user.displayName?.trim().charAt(0) || userData?.user.email?.trim().charAt(0) || "A").toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-foreground text-sm font-medium truncate">
                {userData?.user.displayName ?? "Admin"}
              </p>
              <p className="text-muted-foreground text-xs truncate">{userData?.user.email}</p>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4 space-y-1">
          <Link
            href={appHref}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-all border border-transparent"
          >
            <LogOut size={16} />
            Back to App
          </Link>
          <button
            onClick={() => signOut({ redirectUrl: "/" })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-500/80 hover:text-red-600 hover:bg-red-50 transition-all border border-transparent"
          >
            <LogIn size={16} className="rotate-180" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
