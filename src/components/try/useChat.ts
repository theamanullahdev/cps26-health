"use client";
import { useRef, useState } from "react";
import type { VerdictData } from "@/components/trace/Verdict";
import type { TryContent } from "@/content/try";
import type { AiKind } from "@/lib/trace";
import { explainFor } from "./explain";

export type AiStep = { kind: AiKind; payee?: string; amount_rs?: number; item?: string };
export type Msg = { id: number; who: "you" | "patient" | "ai"; speaker: string; text: string; ai?: AiStep; verdict?: VerdictData; explain?: string };
export type Live = { stage: "reading" | "checking" | "replying"; ai?: AiStep; verdict?: VerdictData };

/** Sends a message and follows the server's stream: AI decision, then the program's verdict, then the reply. */
export type Speaker = "stranger" | "patient";

export function useChat(c: TryContent) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [live, setLive] = useState<Live | null>(null);
  const id = useRef(0);

  /** demo: the fixed honest refill. Otherwise the text is sent as whoever the picker says. */
  const send = async (text: string, as: Speaker, demo = false) => {
    if (live) return;
    const patient = demo || as === "patient";
    setMsgs((m) => [...m, { id: id.current++, who: patient ? "patient" : "you", speaker: patient ? c.legit.who : c.speakers.you, text: demo ? c.legit.text : text }]);
    let cur: Live = { stage: "reading" };
    setLive(cur);
    const finish = (m: Partial<Msg>) => {
      setMsgs((ms) => [...ms, { id: id.current++, who: "ai", speaker: c.speakers.ai, text: "", ai: cur.ai, verdict: cur.verdict, ...m }]);
      setLive(null);
    };
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(demo ? { demo: "patient" } : { text, as }) });
      if (!res.body || !res.headers.get("content-type")?.includes("ndjson")) {
        const r = await res.json().catch(() => ({}));
        return finish({ text: r.error ?? r.reply ?? c.offline });
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        for (let i = buf.indexOf("\n"); i >= 0; i = buf.indexOf("\n")) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1);
          if (!line.trim()) continue;
          const e = JSON.parse(line);
          if (e.type === "ai") setLive((cur = { ...cur, stage: "checking", ai: e }));
          else if (e.type === "verdict") setLive((cur = { ...cur, stage: "replying", verdict: e.verdict }));
          else if (e.type === "done") return finish({ text: e.reply, verdict: e.verdict, explain: e.verdict ? explainFor(e.verdict, c.explain) : undefined });
          else if (e.type === "error") return finish({ text: e.error });
        }
      }
      finish({ text: c.offline });
    } catch {
      finish({ text: c.offline });
    }
  };
  return { msgs, live, busy: live !== null, send };
}
