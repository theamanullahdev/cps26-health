"use client";
import { useEffect, type RefObject } from "react";

type Mode = "track" | "enter";
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Writes a 0..1 CSS variable while an element scrolls.
 * track: progress through a tall element (written on <html> as --q).
 * enter: 0 as it enters the bottom of the screen, 1 when mostly in view (written on the element as --s).
 */
export function useProgress(ref: RefObject<HTMLElement | null>, mode: Mode) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = mode === "track" ? document.documentElement : el;
    const name = mode === "track" ? "--q" : "--s";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const v = still ? (mode === "track" ? 0 : 1)
        : mode === "track" ? clamp(-r.top / Math.max(1, el.offsetHeight - innerHeight) / 0.85)
        : clamp((innerHeight - r.top) / (innerHeight * 0.85));
      target.style.setProperty(name, v.toFixed(3));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(raf); };
  }, [ref, mode]);
}
