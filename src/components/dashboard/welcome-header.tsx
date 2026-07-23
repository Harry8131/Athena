"use client";

import { motion } from "framer-motion";

export function WelcomeHeader({
  displayName,
  avatarUrl,
}: {
  displayName: string | null;
  avatarUrl: string | null;
}) {
  const name = displayName?.split(" ")[0] || "Warrior";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-3 sm:gap-5 p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative flex shrink-0 items-center justify-center"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Profile"
            width={64}
            height={64}
            className="h-16 w-16 rounded-full border border-border object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-muted text-xl font-bold text-muted-foreground">
            {initial}
          </div>
        )}
      </motion.div>
      <div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] welcome-header-subtitle text-white"
        >
          Welcome back, future doctor
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight welcome-header-name text-white"
        >
          {name}
        </motion.h1>
      </div>
    </div>
  );
}
