import type { TryContent } from "@/content/try";
import { cn } from "@/lib/utils";
import { Decision } from "./Decision";
import { Outcome } from "./Outcome";
import { Pending } from "./Pending";
import type { Live, Msg } from "./useChat";

/** A person's message: right side, monospace, like something typed into a phone. */
function Said({ m }: { m: Msg }) {
  return (
    <li className="a-fade ml-auto flex max-w-[min(42rem,92%)] flex-col items-end gap-1">
      <span className={cn("rounded-sm px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide", m.who === "patient" ? "bg-lime text-ink" : "bg-secondary")}>{m.speaker}</span>
      <p className="r-in break-words bg-card px-3 py-2 font-mono text-[15px] shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--foreground)_12%,transparent)]">{m.text}</p>
    </li>
  );
}

/** The assistant's turn, in the order things happened: its decision, the program's verdict, its reply. */
function Turn({ m, live, c }: { m?: Msg; live?: Live; c: TryContent }) {
  const ai = m?.ai ?? live?.ai;
  const verdict = m?.verdict ?? live?.verdict;
  return (
    <li className="flex flex-col items-start gap-2.5">
      <span className="rounded-sm bg-forest px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-lime">{c.speakers.ai}</span>
      {ai && <Decision ai={ai} c={c.pending} />}
      {live && !verdict && <Pending live={live} c={c.pending} />}
      {verdict && <div data-outcome className="w-full"><Outcome v={verdict} c={c.outcome} explain={m?.explain} /></div>}
      {m?.text && <p className="a-fade max-w-[70ch] break-words text-lg leading-relaxed">{m.text}</p>}
      {live?.stage === "replying" && <Pending live={live} c={c.pending} />}
    </li>
  );
}

export function Transcript({ msgs, live, c }: { msgs: Msg[]; live: Live | null; c: TryContent }) {
  return (
    <ol className="flex flex-col gap-6" aria-live="polite">
      {msgs.map((m) => (m.who === "ai" ? <Turn key={m.id} m={m} c={c} /> : <Said key={m.id} m={m} />))}
      {live && <Turn live={live} c={c} />}
    </ol>
  );
}
