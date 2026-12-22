"use client";
import { useEffect, useState } from "react";
import type { LiveBoard } from "@/server/live";

/** Polls the board every 2.5 s; keeps the last good copy if a poll fails. since: count only attempts after this. */
export function useBoard(since: string | null) {
  const [board, setBoard] = useState<LiveBoard | null>(null);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const r = await fetch(since ? `/api/live?since=${encodeURIComponent(since)}` : "/api/live", { cache: "no-store" });
        if (r.ok && alive) setBoard(await r.json());
      } catch {}
    };
    tick();
    const t = setInterval(tick, 2500);
    return () => { alive = false; clearInterval(t); };
  }, [since]);
  return board;
}
