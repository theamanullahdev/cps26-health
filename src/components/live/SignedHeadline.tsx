import type { LiveContent } from "@/content/live";
import type { LiveSigned } from "@/server/live";

/** A prescription the doctor just signed, shown before anyone tries to spend against it. */
export function SignedHeadline({ s, c }: { s: LiveSigned; c: LiveContent }) {
  return (
    <div key={s.tx} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="inline-block px-5 py-2 r-in display text-[clamp(3rem,9vw,8rem)] bg-background text-ink">{c.signedTitle}</div>
      <p className="mt-5 text-[clamp(1.5rem,3vw,2.75rem)] font-bold">{s.item} {s.strength} × {s.quantity} · {s.fills} fills</p>
      <p className="mt-3 font-mono text-lg opacity-80">{c.signedBy} {s.doctor}</p>
      <p className="mt-6 opacity-70">{c.signedNote}</p>
    </div>
  );
}
