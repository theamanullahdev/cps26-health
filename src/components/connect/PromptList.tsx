"use client";
import { useState } from "react";
import type { ConnectContent } from "@/content/connect";
import { cn } from "@/lib/utils";
import { copyText } from "@/lib/copyText";

/** Example prompts; tap one to copy it, then paste it into your own AI. */
export function PromptList({ c }: { c: ConnectContent }) {
  const [copied, setCopied] = useState<number | null>(null);
  const copy = async (i: number, text: string) => {
    if (await copyText(text)) { setCopied(i); setTimeout(() => setCopied(null), 1800); }
  };
  return (
    <ul className="mt-4 flex flex-col gap-2">
      {c.prompts.map((p, i) => (
        <li key={p.label}>
          <button type="button" onClick={() => copy(i, p.text)}
            className={cn("w-full rounded-card border-2 bg-card p-3 text-left transition-colors active:scale-[.99]", copied === i ? "border-forest" : "border-foreground/15 hover:border-foreground/50")}>
            <span className="flex justify-between gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {p.label}{copied === i && <span className="normal-case tracking-normal text-forest">{c.copiedPrompt}</span>}
            </span>
            <span className="mt-1 block font-mono text-sm">{p.text}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
