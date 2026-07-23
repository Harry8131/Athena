"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ProgressStepper } from "@/components/onboarding/progress-stepper";
import { Sparkles, ArrowRight } from "lucide-react";

function usePompom() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:99999;";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d")!;
    const colors = ["#3b82f6", "#68b298", "#f472b6", "#60a5fa", "#a78bfa", "#ffffff", "#34d399"];

    type P = { x: number; y: number; vx: number; vy: number; color: string; alpha: number; size: number; rot: number; rotSpeed: number; shape: "circle" | "rect" | "ribbon" };

    function burst(ox: number, oy: number, angle: number, count: number): P[] {
      return Array.from({ length: count }, () => {
        const spread = ((Math.random() - 0.5) * 60 * Math.PI) / 180;
        const rad = (angle * Math.PI) / 180 + spread;
        const speed = 8 + Math.random() * 14;
        return { x: ox, y: oy, vx: Math.cos(rad) * speed, vy: Math.sin(rad) * speed, color: colors[Math.floor(Math.random() * colors.length)], alpha: 1, size: 6 + Math.random() * 10, rot: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 15, shape: (["circle", "rect", "ribbon"] as const)[Math.floor(Math.random() * 3)] };
      });
    }

    const W = canvas.width, H = canvas.height;
    let particles: P[] = [];
    particles.push(...burst(0, H, -55, 80), ...burst(W, H, -125, 80));
    const t2 = setTimeout(() => { particles.push(...burst(W * 0.15, H, -65, 60), ...burst(W * 0.85, H, -115, 60)); }, 350);
    const t3 = setTimeout(() => { particles.push(...burst(W * 0.5, H, -90, 70), ...burst(W * 0.05, H * 0.5, -30, 40), ...burst(W * 0.95, H * 0.5, -150, 40)); }, 700);

    let frame: number, tick = 0;
    function draw() {
      tick++;
      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.98; p.rot += p.rotSpeed;
        if (tick > 50) p.alpha = Math.max(0, p.alpha - 0.014);
        if (p.alpha <= 0) continue;
        ctx.save(); ctx.globalAlpha = p.alpha; ctx.translate(p.x, p.y); ctx.rotate((p.rot * Math.PI) / 180); ctx.fillStyle = p.color;
        if (p.shape === "circle") { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
        else if (p.shape === "ribbon") { ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3); }
        else { ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size); }
        ctx.restore();
      }
      if (particles.some((p) => p.alpha > 0)) frame = requestAnimationFrame(draw);
      else canvas.remove();
    }
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); clearTimeout(t2); clearTimeout(t3); canvas.remove(); };
  }, []);
}

export default function CompletePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  usePompom();

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] py-10 px-4">
      {/* Full-bleed background layer (escapes the centered onboarding layout column) */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        style={{ background: "linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 50%, #EDF6FF 100%)" }}
      >
        <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-blue-400/[0.04] blur-[80px]" />
        <div className="absolute -bottom-40 -right-32 w-[500px] h-[500px] rounded-full bg-emerald-400/[0.04] blur-[80px]" />
      </div>
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 w-full max-w-lg">
        <div className="onboarding-stepper-container">
          <ProgressStepper currentStep="completed" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full rounded-[20px] bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] text-foreground"
        >
          <div className="flex flex-col items-center px-6 py-8 text-center space-y-6">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                delay: 0.2,
                type: "spring",
                stiffness: 200,
                damping: 15,
              }}
              className="mx-auto"
            >
              <Sparkles className="h-14 w-14 text-athena-blue" />
            </motion.div>

            <h1 className="text-2xl font-bold text-foreground">You&apos;re all set!</h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground leading-relaxed text-sm"
            >
              Your personalized study plan is ready. Your sessions are
              scheduled, and your learning queue is loaded with targeted
              lessons.
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-xs text-muted-foreground italic"
            >
              Remember: consistency compounds more than intensity.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="w-full pt-2"
            >
              <button
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: ["user"] });
                  router.push("/dashboard");
                }}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-4 text-base font-bold text-white transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 shadow-[0_4px_12px_rgba(37,99,235,0.15)] hover:shadow-[0_4px_20px_rgba(37,99,235,0.25)] cursor-pointer"
              >
                {/* Shimmer effect */}
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-white/20 transition-transform duration-700 group-hover:translate-x-full"
                  aria-hidden="true"
                />
                <span>Go to Dashboard</span>
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
