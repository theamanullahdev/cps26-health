"use client";
import { useRef } from "react";
import { PulseField } from "@/components/hero/PulseField";
import { RiseText } from "@/components/hero/RiseText";
import { RollingLine } from "@/components/hero/RollingLine";
import { useProgress } from "@/hooks/useProgress";
import type { HomeContent } from "@/content/home";

export function Hero({ c }: { c: HomeContent["hero"] }) {
  const track = useRef<HTMLElement>(null);
  useProgress(track, "track");
  return (
    <section ref={track} className="relative h-[220svh]">
      <div className="sticky top-0 h-svh overflow-hidden pt-14">
        <PulseField className="absolute inset-0 size-full" ink="#25190f" accent="#1f8c48" paper="#efeee2" />
        <div className="relative flex h-full flex-col items-center justify-center px-3 text-center">
          <div className="w-full [container-type:inline-size]">
            <h1 className="pulse-word display whitespace-nowrap text-[18.4cqw] leading-[0.92]">
              <RiseText text={c.word} delay={450} step={85} />
            </h1>
          </div>
          <p className="a-fade display mt-4 text-3xl [animation-delay:1.3s] sm:text-5xl">{c.tagline}</p>
          <p className="a-fade mt-3 max-w-xl bg-background/80 px-2 text-base text-muted-foreground [animation-delay:1.55s] sm:text-lg">{c.sub}</p>
          <div className="a-fade mt-6 [animation-delay:1.8s]"><RollingLine lead={c.rollLead} items={c.roll} /></div>
          <p className="absolute bottom-5 text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">{c.hint} ↓</p>
        </div>
      </div>
    </section>
  );
}
