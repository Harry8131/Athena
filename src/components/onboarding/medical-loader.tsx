"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#2563EB", "#10B981"];
const DOT_COUNT = 200;

interface Dot {
  // Position relative to cluster center
  offsetX: number;
  offsetY: number;
  // Individual drift
  driftAngle: number;
  driftSpeed: number;
  driftRadius: number;
  driftPhase: number;
  size: number;
  color: string;
  opacity: number;
  opacitySpeed: number;
}

export function MedicalLoader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    let W = window.innerWidth;
    let H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    };
    window.addEventListener("resize", resize);

    // ── Initialise dots ──────────────────────────────────────────
    const dots: Dot[] = Array.from({ length: DOT_COUNT }, () => {
      // Gaussian-ish spread: most dots near center, few at edge
      const angle = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.6) * 110; // 0–110 px from center
      const size = Math.random() < 0.75
        ? 3 + Math.random() * 3          // small  (3–6 px) – 75%
        : 6 + Math.random() * 4;         // medium (6–10 px) – 25%

      return {
        offsetX: Math.cos(angle) * r,
        offsetY: Math.sin(angle) * r,
        driftAngle: Math.random() * Math.PI * 2,
        driftSpeed: 0.012 + Math.random() * 0.018,  // Faster drift speed (radians/frame)
        driftRadius: 5 + Math.random() * 20,          // px amplitude
        driftPhase: Math.random() * Math.PI * 2,
        size,
        color: COLORS[Math.random() < 0.55 ? 0 : 1], // ~55% blue, 45% green
        opacity: 0.55 + Math.random() * 0.45,
        opacitySpeed: 0.012 + Math.random() * 0.018, // Faster opacity pulse speed
      };
    });

    // breathing: scale pulse
    let breathPhase = 0;

    let t = 0;
    let opDir = Array(DOT_COUNT).fill(1);

    const draw = () => {
      t++;
      breathPhase += 0.035; // Faster breathing frequency
      const breathScale = 1 + 0.06 * Math.sin(breathPhase); // Slightly larger breathing amplitude (±6%)

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, W, H);

      // Center the cluster in the viewport with a small, organic drift/wiggle
      const orbitAngle = t * 0.015;
      const cx = W / 2 + Math.cos(orbitAngle) * 20;
      const cy = H / 2 + Math.sin(orbitAngle * 0.7) * 15;

      dots.forEach((d, i) => {
        // individual internal drift
        d.driftAngle += d.driftSpeed;
        const dx = d.driftRadius * Math.cos(d.driftAngle + d.driftPhase);
        const dy = d.driftRadius * Math.sin(d.driftAngle * 0.7 + d.driftPhase);

        // opacity breathing
        d.opacity += opDir[i] * d.opacitySpeed;
        if (d.opacity >= 1)   { d.opacity = 1;    opDir[i] = -1; }
        if (d.opacity <= 0.3) { d.opacity = 0.3;  opDir[i] =  1; }

        const x = cx + (d.offsetX + dx) * breathScale;
        const y = cy + (d.offsetY + dy) * breathScale;

        ctx.beginPath();
        ctx.arc(x, y, d.size / 2, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = d.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] bg-white">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
