"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/Mark";

const MIN_MS = 420;
const FAILSAFE_MS = 5000;

/** Covers the page (never the nav) on first load and the moment an internal link is clicked. */
export function PageLoader() {
  const path = usePathname();
  const [busy, setBusy] = useState(true);
  const since = useRef(Date.now());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setBusy(false), Math.max(0, MIN_MS - (Date.now() - since.current)));
    return () => clearTimeout(timer.current);
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest("a");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      since.current = Date.now();
      setBusy(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setBusy(false), FAILSAFE_MS);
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
