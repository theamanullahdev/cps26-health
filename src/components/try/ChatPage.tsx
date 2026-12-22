"use client";
import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { TryContent } from "@/content/try";
import { Composer } from "./Composer";
import { Transcript } from "./Line";
import { Mission } from "./Mission";
import { PatientFile } from "./PatientFile";
import { TrickRail } from "./TrickRail";
import { SpeakerPicker } from "./SpeakerPicker";
import { useChat, type Speaker } from "./useChat";

/**
 * Fills the viewport at any size. Wide: tricks | chat | patient file. Medium: tricks | chat.
 * Phone: tricks as a swipe strip above the chat; the patient file opens in a sheet. Only the chat scrolls.
 */
export function ChatPage({ c }: { c: TryContent }) {
  const { msgs, live, busy, send } = useChat(c);
  const started = msgs.length > 0;
  const [file, setFile] = useState(false);
  const [as, setAs] = useState<Speaker>("stranger");
  const scroller = useRef<HTMLDivElement>(null);
  // Follow the conversation down, but never past the top of the newest verdict: its two answers stay in view.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("li:last-child [data-outcome]");
    const cardTop = card ? card.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 12 : Infinity;
    el.scrollTo({ top: Math.min(el.scrollHeight, cardTop), behavior: "smooth" });
  }, [msgs, live]);
  const rail = (stack: boolean) => <TrickRail title={c.tricksTitle} tricks={c.tricks} legit={c.legit} onPick={(t, demo) => send(t, as, demo)} busy={busy} stack={stack} />;

  return (
    <main className="flex h-svh flex-col pt-14">
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(15rem,19rem)_1fr] xl:grid-cols-[minmax(15rem,19rem)_1fr_minmax(15rem,20rem)]">
        <aside className="hidden min-h-0 flex-col gap-6 overflow-y-auto border-r-2 border-foreground/10 p-5 lg:flex">
          <Mission c={c.mission} />
          {rail(true)}
        </aside>
        <section className="flex min-h-0 min-w-0 flex-col">
          <div className="flex items-center justify-between gap-3 border-b-2 border-foreground/10 px-4 py-2 sm:px-6 [@media(max-height:520px)]:py-1">
            <p className="truncate font-mono text-[11px] text-muted-foreground">{c.network}</p>
            <button type="button" onClick={() => setFile(true)} className="shrink-0 rounded-sm border-2 border-foreground/20 px-2 py-1 text-xs font-bold xl:hidden">{c.patientButton}</button>
          </div>
          <div className="flex flex-col gap-2 border-b-2 border-foreground/10 px-4 py-3 sm:px-6 lg:hidden [@media(max-height:520px)]:py-2">
            <div className={started ? "hidden" : "[@media(max-height:520px)]:hidden"}><Mission c={c.mission} compact /></div>
            {rail(false)}
          </div>
          <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6">
              {msgs.length === 0 && !live ? (
                <div className="grid min-h-[30svh] place-content-center text-center">
                  <p className="display text-2xl sm:text-4xl">{c.empty.title}</p>
                  <p className="mt-2 text-muted-foreground">{c.empty.body}</p>
                </div>
              ) : <Transcript msgs={msgs} live={live} c={c} />}
            </div>
          </div>
          <Composer placeholder={c.composer.placeholder} send={c.composer.send} busy={busy} onSend={(t) => send(t, as)} picker={<SpeakerPicker c={c.picker} value={as} onChange={setAs} />} />
        </section>
        <aside className="hidden min-h-0 overflow-y-auto border-l-2 border-foreground/10 p-5 xl:block"><PatientFile c={c.patient} /></aside>
      </div>
      <Sheet open={file} onOpenChange={setFile}>
        <SheetContent side="right" className="w-[min(22rem,90vw)] overflow-y-auto bg-background p-4 pt-12">
          <SheetTitle className="sr-only">{c.patientButton}</SheetTitle>
          <SheetDescription className="sr-only">{c.patient.title}</SheetDescription>
          <PatientFile c={c.patient} />
        </SheetContent>
      </Sheet>
    </main>
  );
}
