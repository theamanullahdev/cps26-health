"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/Mark";

const FIRST_MS = 420;
const SLOW_MS = 300;
const FAILSAFE_MS = 5000;

/**
 * Covers the page (never the nav) on first load. On later link clicks it appears only if the next page
 * takes longer than SLOW_MS: cached and prefetched pages swap instantly with no flash.
 */
export function PageLoader() {
  const path = usePathname();
  const [busy, setBusy] = useState(true);
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (first.current) {
      first.current = false;
      timer.current = setTimeout(() => setBusy(false), FIRST_MS);
    } else setBusy(false);
    return () => clearTimeout(timer.current);
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest("a");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setBusy(true);
        timer.current = setTimeout(() => setBusy(false), FAILSAFE_MS);
      }, SLOW_MS);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div role="status" aria-label="Loading" aria-hidden={!busy}
      className={`fixed inset-x-0 bottom-0 top-14 z-50 grid place-items-center bg-background ${busy ? "" : "pointer-events-none opacity-0 transition-opacity duration-300"}`}>
      <Mark className="a-beat size-14" />
    </div>
  );
}
