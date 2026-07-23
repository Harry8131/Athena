"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Clock, Target, ArrowRight } from "lucide-react";
import { useQuestContext } from "./quest-context";

export function QuestResultsScreen() {
  const router = useRouter();
  const ctx = useQuestContext();

  const accuracy = ctx.problems.length > 0
    ? Math.round((ctx.score / ctx.problems.length) * 100)
    : 0;

  const minutes = Math.floor(ctx.elapsed / 60);
  const seconds = ctx.elapsed % 60;

  useEffect(() => {
    if (accuracy < 50) return;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:99999;";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx2 = canvas.getContext("2d")!;

    const colors = ["#68b298", "#3b82f6", "#8ecfb8", "#60a5fa", "#34d399"];

    type Particle = { x: number; y: number; vx: number; vy: number; color: string; alpha: number; size: number; rot: number; rotSpeed: number; shape: "circle" | "rect" | "ribbon" };

    function burst(originX: number, originY: number, angle: number, count: number): Particle[] {
      return Array.from({ length: count }, () => {
        const spread = ((Math.random() - 0.5) * 60 * Math.PI) / 180;
        const rad = (angle * Math.PI) / 180 + spread;
        const speed = 8 + Math.random() * 14;
        return {
          x: originX,
          y: originY,
          vx: Math.cos(rad) * speed,
          vy: Math.sin(rad) * speed,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          size: 6 + Math.random() * 10,
          rot: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 15,
          shape: (["circle", "rect", "ribbon"] as const)[Math.floor(Math.random() * 3)],
        };
      });
    }

    const W = canvas.width;
    const H = canvas.height;
    let particles: Particle[] = [];

    // Initial burst from both bottom corners
    particles.push(...burst(0, H, -55, 70));
    particles.push(...burst(W, H, -125, 70));

    const t2 = setTimeout(() => {
      particles.push(...burst(W * 0.15, H, -65, 50));
      particles.push(...burst(W * 0.85, H, -115, 50));
    }, 350);

    const t3 = accuracy >= 70 ? setTimeout(() => {
      particles.push(...burst(W * 0.5, H, -90, 60));
      particles.push(...burst(W * 0.05, H * 0.5, -30, 40));
      particles.push(...burst(W * 0.95, H * 0.5, -150, 40));
    }, 700) : null;

    let frame: number;
    let tick = 0;
    function draw() {
      tick++;
      ctx2.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.vx *= 0.98;
        p.rot += p.rotSpeed;
        if (tick > 50) p.alpha = Math.max(0, p.alpha - 0.016);
        if (p.alpha <= 0) continue;
        ctx2.save();
        ctx2.globalAlpha = p.alpha;
        ctx2.translate(p.x, p.y);
        ctx2.rotate((p.rot * Math.PI) / 180);
        ctx2.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx2.beginPath();
          ctx2.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx2.fill();
        } else if (p.shape === "ribbon") {
          ctx2.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
        } else {
          ctx2.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        ctx2.restore();
      }
      if (particles.some((p) => p.alpha > 0)) {
        frame = requestAnimationFrame(draw);
      } else {
        canvas.remove();
      }
    }
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(t2);
      if (t3) clearTimeout(t3);
      canvas.remove();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="quest-results-page flex flex-col items-center justify-center px-4 py-4 w-full h-screen overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: `
        .quest-results-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
          color: var(--foreground) !important;
          height: 100vh !important;
          overflow: hidden !important;
        }

        .quest-results-page-content {
          position: relative !important;
          z-index: 2 !important;
          width: 100% !important;
          max-width: 26rem !important;
        }

        /* Top accent line */
        .quest-results-accent-line {
          height: 4px !important;
          width: 100% !important;
          background: linear-gradient(to right, var(--athena-blue), var(--athena-green), var(--athena-blue)) !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          z-index: 10 !important;
        }

        /* Card styling */
        .quest-results-card {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          border-radius: 1rem !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }

        .quest-results-card:hover {
          border-color: rgba(37,99,235,0.30) !important;
          box-shadow: 0 8px 24px rgba(37,99,235,0.10), 0 2px 8px rgba(15,23,42,0.06) !important;
          transform: translateY(-1px) !important;
        }

        /* Header icon circle style */
        .quest-results-icon-circle {
          background: rgba(104, 178, 152, 0.10) !important;
          border: 1.5px solid rgba(104, 178, 152, 0.35) !important;
        }

        .quest-results-text-primary {
          color: var(--foreground) !important;
        }

        .quest-results-text-muted {
          color: var(--muted-foreground) !important;
        }

        .quest-results-text-amber {
          color: var(--athena-blue) !important;
        }

        .quest-results-text-emerald {
          color: var(--athena-green) !important;
        }

        /* Dashboard button styling */
        .quest-results-btn {
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          border-radius: 9999px !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          box-shadow: 0 4px 12px rgba(37,99,235,0.25) !important;
        }

        .quest-results-btn:hover {
          box-shadow: 0 6px 16px rgba(37,99,235,0.35) !important;
          transform: translateY(-1px) !important;
        }

        /* List item styles */
        .quest-results-list-item {
          background: var(--muted) !important;
          border: 1px solid var(--border) !important;
          border-radius: 0.6rem !important;
          transition: all 0.25s ease !important;
        }

        .quest-results-list-item:hover {
          border-color: rgba(104, 178, 152, 0.35) !important;
          transform: translateX(3px) !important;
        }
      `}} />

      <div className="quest-results-accent-line" />

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="quest-results-page-content space-y-4"
      >
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full quest-results-icon-circle">
            <Trophy className="h-7 w-7 text-athena-green" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight quest-results-text-primary">Quest Complete!</h1>
          <p className="mt-1 text-xs quest-results-text-muted">
            {accuracy >= 80
              ? "Outstanding performance!"
              : accuracy >= 60
                ? "Good effort, keep pushing!"
                : "Every quest makes you stronger."}
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="quest-results-card p-3 text-center">
            <Target className="mx-auto mb-1 h-5 w-5 text-athena-green" />
            <p className="text-xl font-black quest-results-text-primary">{ctx.score}/{ctx.problems.length}</p>
            <p className="text-[10px] uppercase tracking-wider font-bold quest-results-text-muted">Correct</p>
          </div>
          <div className="quest-results-card p-3 text-center flex flex-col justify-center items-center">
            <div className="text-xl font-black text-athena-green">{accuracy}%</div>
            <p className="mt-1 text-[10px] uppercase tracking-wider font-bold quest-results-text-muted">Accuracy</p>
          </div>
          <div className="quest-results-card p-3 text-center">
            <Clock className="mx-auto mb-1 h-5 w-5 text-athena-blue" />
            <p className="text-xl font-black quest-results-text-primary">{minutes}:{seconds.toString().padStart(2, "0")}</p>
            <p className="text-[10px] uppercase tracking-wider font-bold quest-results-text-muted">Time</p>
          </div>
        </div>

        {/* Bucket breakdown */}
        <div className="space-y-1.5">
          <h3 className="text-[10px] uppercase tracking-wider font-bold quest-results-text-muted">Performance by Focus</h3>
          <div className="space-y-1.5">
            {(["weak", "mid", "stretch"] as const).map((bucket) => {
              const bucketProblems = ctx.problems.filter((p) => p.bucket === bucket);
              if (bucketProblems.length === 0) return null;
              const correct = bucketProblems.filter((p) => p.isCorrect).length;
              const label =
                bucket === "weak" ? "Weak Areas" : bucket === "mid" ? "Mid Level" : "Stretch";
              return (
                <div key={bucket} className="flex items-center justify-between quest-results-list-item px-3 py-1.5">
                  <span className="text-xs font-semibold quest-results-text-primary">{label}</span>
                  <span className="text-xs font-bold quest-results-text-primary bg-muted px-2 py-0.5 rounded-full border border-border">
                    {correct}/{bucketProblems.length}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            onClick={() => ctx.enterReview()}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-athena-blue bg-athena-blue/10 py-2.5 text-sm font-bold text-athena-blue transition-all hover:bg-athena-blue/20"
          >
            Review Questions
          </button>
          <button
            onClick={() => {
              window.location.href = "/dashboard";
            }}
            className="flex w-full items-center justify-center gap-2 quest-results-btn py-2.5 text-sm"
          >
            Back to Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
