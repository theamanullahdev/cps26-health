import Link from "next/link";
import type { DoctorContent } from "@/content/doctor";

export type Signed = { ok: true; slug: string; account: string; tx: string } | { ok: false; code: string; msg: string };

/** The outcome of a signing: anchored with links onward, or refused by the program. */
export function SignedCard({ r, c, onAgain }: { r: Signed; c: DoctorContent; onAgain: () => void }) {
  return (
    <div className={`rounded-card p-5 ${r.ok ? "bg-lime text-ink" : "border-4 border-dashed border-foreground bg-card"}`}>
      <p className="display text-4xl">{r.ok ? c.okTitle : c.noTitle}</p>
      <p className="mt-2">{r.ok ? c.okBody : c.noBody}</p>
      {!r.ok && <p className="mt-2 font-mono text-sm">{r.code}</p>}
      {r.ok && (
        <div className="mt-4 flex flex-col gap-2 font-bold">
          <a className="underline" href={`https://explorer.solana.com/tx/${r.tx}?cluster=devnet`} target="_blank" rel="noreferrer">{c.explorer}</a>
          <Link className="underline" href={`/verify?rx=${r.slug}`}>{c.check}</Link>
          <Link className="underline" href="/try">{c.tryIt}</Link>
        </div>
      )}
      <button onClick={onAgain} className="mt-4 r-in border-2 border-current px-3 py-1 text-sm font-bold">{c.again}</button>
    </div>
  );
}
