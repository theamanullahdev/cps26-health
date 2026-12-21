"use client";
import { useEffect, useState } from "react";

type Props = { lead: string; items: string[]; every?: number };

/** "Right now it is taking orders from: ___" with the blank swapping every few seconds. */
export function RollingLine({ lead, items, every = 2200 }: Props) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), every);
    return () => clearInterval(id);
  }, [items.length, every]);
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-2 text-sm sm:text-lg">
      <span className="text-muted-foreground">{lead}</span>
      <span className="inline-block overflow-hidden align-bottom">
        <span key={i} className="a-up inline-block rounded-sm bg-foreground px-2 font-mono font-bold text-background">{items[i]}</span>
      </span>
    </p>
  );
}
