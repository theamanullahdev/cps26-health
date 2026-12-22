"use client";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSwipe } from "@/hooks/useSwipe";
import { cn } from "@/lib/utils";
import type { HomeContent } from "@/content/home";
import { Panel } from "./Panel";
import { panelTitle } from "./styles";

/** Three customer doors. On phones, swipe the card sideways to move between them. */
export function DoorsPanel({ c }: { c: HomeContent["doors"] }) {
  const keys = c.tabs.map((t) => t.key);
  const [tab, setTab] = useState(keys[0]);
  const swipe = useSwipe((dir) => setTab((cur) => keys[(keys.indexOf(cur) - dir + keys.length) % keys.length]));
  return (
    <Panel label={c.label} tone="espresso">
      <h2 className={panelTitle}>{c.title}</h2>
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="mt-8 flex-col">
        <TabsList className="grid h-auto! w-full grid-cols-3 gap-1 rounded-card bg-background/10 p-1 sm:w-fit">
          {c.tabs.map((t) => (
            <TabsTrigger key={t.key} value={t.key}
              className="min-h-11 px-2 text-sm font-bold sm:px-5 sm:text-base text-background/70 hover:text-background data-active:bg-lime data-active:text-ink sm:flex-none">
              {t.name}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="mt-3 flex justify-center gap-1.5 sm:hidden" aria-hidden="true">
          {keys.map((k) => <span key={k} className={cn("h-1.5 rounded-full transition-all", k === tab ? "w-5 bg-lime" : "w-1.5 bg-background/30")} />)}
        </div>
        {c.tabs.map((t) => (
          <TabsContent key={t.key} value={t.key} className="a-fade mt-5 touch-pan-y" {...swipe}>
            <p className="display max-w-3xl text-2xl sm:text-3xl">{t.who}</p>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <div className="rounded-card bg-lime p-5 text-ink">
                <p className="text-xs font-bold uppercase tracking-wider">{c.allowedLabel}</p>
                <p className="mt-2 text-lg">{t.allowed}</p>
              </div>
              <div className="rounded-card border-2 border-background/30 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-lime">{c.blockedLabel}</p>
                <p className="mt-2 text-lg">{t.blocked}</p>
              </div>
            </div>
            <p className="mt-4 font-mono text-sm text-background/70">{c.paysLabel}: {t.pays}</p>
          </TabsContent>
        ))}
      </Tabs>
    </Panel>
  );
}
