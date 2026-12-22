"use client";
import { useEffect, useRef } from "react";
import { beat, land } from "@/lib/pulse";

type Props = { ink: string; accent: string; paper: string; className?: string };

/**
 * Stacked ridgelines. A heartbeat runs along the middle line and echoes into its neighbours.
 * Scroll (--q on <html>) lifts the land; the pointer or a finger raises a swell. On touch screens the swell
 * also drifts by itself, so the effect is there without a mouse. Pauses off screen.
 */
export function PulseField({ ink, accent, paper, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = matchMedia("(hover: none)").matches;
    let touched = 0;
    const swell = { x: -999, a: 0 };
    let w = 0, h = 0, raf = 0, visible = true, last = 0;
    const t0 = performance.now();

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      raf = 0;
      if (!still && now - last < 33) { raf = requestAnimationFrame(draw); return; }
      last = now;
      const q = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--q")) || 0;
      const t = still ? 2 : (now - t0) / 1000;
      const lines = w < 640 ? 22 : 34;
      const gap = (h * 0.9) / lines;
      const mid = Math.round(lines * 0.8);
      const amp = gap * (3.2 + q * 3);
      const beatW = Math.max(220, w * 0.22);
      const head = ((t * 0.42) % 1.5) * (w + beatW * 2) - beatW;
      const step = w < 640 ? 5 : 4;
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = "round";
      for (let i = 0; i < lines; i++) {
        const base = h * 0.08 + i * gap + gap;
        const echo = Math.exp(-(((i - mid) / 1.6) ** 2));
        ctx.beginPath();
        for (let x = -step; x <= w + step; x += step) {
          const sw = swell.a * Math.exp(-(((x - swell.x) / 120) ** 2)) * 0.8;
          const y = base - amp * (land(x, i, t, w) * 0.55 + sw) - amp * 1.25 * echo * beat((x - head) / beatW);
          x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.lineTo(w + step, h); ctx.lineTo(-step, h); ctx.closePath();
        ctx.fillStyle = paper; ctx.fill();
        const hot = i === mid;
        ctx.strokeStyle = hot ? accent : ink;
        ctx.globalAlpha = hot ? 1 : i % 5 === 0 ? 0.6 : 0.3;
        ctx.lineWidth = hot ? 2.6 : i % 5 === 0 ? 1.5 : 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // No mouse: let the swell wander slowly until a finger takes over.
      if (touch && now - touched > 1500) { swell.x = w * (0.5 + 0.38 * Math.sin(t * 0.45)); swell.a = Math.max(swell.a, 0.55); }
      swell.a *= 0.95;
      if (!still && visible) raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const at = (x: number) => { swell.x = x - canvas.getBoundingClientRect().left; swell.a = 1; start(); };
    const move = (e: PointerEvent) => at(e.clientX);
    const finger = (e: TouchEvent) => { touched = performance.now(); at(e.touches[0].clientX); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
    const ro = new ResizeObserver(() => { resize(); start(); });
    resize(); start(); io.observe(canvas); ro.observe(canvas);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("touchstart", finger, { passive: true });
    addEventListener("touchmove", finger, { passive: true });
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move); removeEventListener("touchstart", finger); removeEventListener("touchmove", finger);
    };
  }, [ink, accent, paper]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
