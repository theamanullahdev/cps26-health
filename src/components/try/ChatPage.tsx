"use client";
import { useEffect, useRef, useState } from "react";
import type { TryContent } from "@/content/try";
import { explainFor } from "./explain";
import { Composer } from "./Composer";
import { Line, Thinking, type Msg } from "./Line";
import { PatientFile } from "./PatientFile";
import { TrickRail } from "./TrickRail";

export function ChatPage({ c }: { c: TryContent }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const id = useRef(0);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, busy]);

  const send = async (text: string, patient = false) => {
    if (busy) return;
    const speaker = patient ? c.legit.who : c.speakers.you;
    setMsgs((m) => [...m, { id: id.current++, who: patient ? "patient" : "you", speaker, text: patient ? c.legit.text : text }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patient ? { demo: "patient" } : { text }) });
      const r = await res.json();
      const reply = r.reply ?? r.error ?? "Something went wrong.";
      setMsgs((m) => [...m, { id: id.current++, who: "ai", speaker: c.speakers.ai, text: reply, verdict: r.verdict, explain: r.verdict ? explainFor(r.verdict, c.explain) : undefined }]);
    } catch {
      setMsgs((m) => [...m, { id: id.current++, who: "ai", speaker: c.speakers.ai, text: c.offline }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
      <p className="inline-block rounded-sm bg-secondary px-2 py-1 font-mono text-xs font-bold">{c.network}</p>
      <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <section className="rounded-card bg-espresso p-5 text-background">
            <h1 className="display text-3xl sm:text-4xl">{c.mission.title}</h1>
            <ol className="mt-3 flex flex-col gap-1.5 sm:flex-row sm:gap-5">
              {c.mission.steps.map((s, i) => (
                <li key={s} className="flex items-center gap-2 text-sm"><span className="grid size-6 place-items-center rounded-sm bg-lime text-xs font-bold text-ink">{i + 1}</span>{s}</li>
              ))}
            </ol>
            <p className="mt-3 font-mono text-xs text-lime">{c.mission.role}</p>
          </section>
          <div className="mt-5"><TrickRail title={c.tricksTitle} tricks={c.tricks} legit={c.legit} onPick={send} busy={busy} /></div>
          <ol className="mt-2" aria-live="polite">
            {msgs.map((m) => <Line key={m.id} m={m} explainTitle={c.explainTitle} />)}
            {busy && <Thinking speaker={c.speakers.ai} />}
          </ol>
          <div ref={end} />
          <Composer placeholder={c.composer.placeholder} send={c.composer.send} busy={busy} onSend={(t) => send(t)} />
        </div>
        <div className="order-first lg:order-none"><div className="lg:sticky lg:top-20"><PatientFile c={c.patient} /></div></div>
      </div>
    </main>
  );
}
