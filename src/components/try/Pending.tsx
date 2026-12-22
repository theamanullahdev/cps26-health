import type { TryContent } from "@/content/try";
import type { Live } from "./useChat";

/** While the server works: what the AI decided, then the program's checks running on Solana. */
export function Pending({ live, c }: { live: Live; c: TryContent["pending"] }) {
  if (live.stage === "reading") return <Status text={c.reading} />;
  if (live.stage === "replying") return <Status text={c.replying} />;
  return (
    <div className="a-fade r-in border-2 border-foreground/15 bg-card p-3 sm:p-4">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.checking}</p>
      <ol className="mt-2 flex flex-col gap-1.5">
        {c.checks.map((q, i) => (
          <li key={q} className="flex items-center gap-2.5 text-sm" style={{ animationDelay: `${i * 350}ms` }}>
            <span className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground" style={{ animationDelay: `${i * 120}ms` }} />
            {q}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Status({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2.5 py-2 text-muted-foreground">
      <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-foreground/60" style={{ animationDelay: `${i * 150}ms` }} />)}</span>
      {text}…
    </p>
  );
}
