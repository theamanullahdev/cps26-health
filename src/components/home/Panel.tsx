"use client";
import { useRef } from "react";
import { useProgress } from "@/hooks/useProgress";
import { cn } from "@/lib/utils";

export type Tone = "paper" | "espresso" | "lime";
type Props = { id?: string; label: string; tone?: Tone; className?: string; children: React.ReactNode };

const tones: Record<Tone, { box: string; dot: string }> = {
  paper: { box: "bg-background text-foreground", dot: "bg-green" },
  espresso: { box: "bg-espresso text-background", dot: "bg-lime" },
  lime: { box: "bg-lime text-ink", dot: "bg-ink" },
};

/** Full-screen panel. Big screens: panels stick and slide over each other. Phones: each panel rises as a card over the last. Exposes --s. */
export function Panel({ id, label, tone = "paper", className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useProgress(ref, "enter");
  const t = tones[tone];
  return (
    <>
      {id && <span id={id} aria-hidden="true" className="block scroll-mt-14" />}
      <section
        ref={ref}
        className={cn(
          "deck relative flex min-h-svh flex-col justify-center overflow-x-clip px-5 py-20 sm:px-10",
          "stack:sticky stack:top-0 stack:rounded-t-card stack:pt-24 stack:shadow-[0_-24px_48px_-24px_rgba(0,0,0,.45)]",
          t.box, className,
        )}
      >
        <div className="deck-in relative mx-auto w-full max-w-6xl">
          <p className="mb-6 flex items-center gap-3 text-sm font-bold uppercase tracking-wider">
            <span className={cn("size-3 rounded-[3px]", t.dot)} />
            {label}
          </p>
          {children}
        </div>
      </section>
    </>
  );
}
