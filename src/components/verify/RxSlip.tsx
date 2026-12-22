import type { SlipCase } from "@/content/verify";

/** The paper slip as the pharmacist sees it, with a scan line while the chain is checked. */
export function RxSlip({ k, scanning }: { k: SlipCase; scanning: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-card border-2 border-foreground bg-card p-5">
      {scanning && <span className="a-scan absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-lime/40 to-transparent" />}
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">℞ {k.patientLabel}</p>
      <p className="display mt-3 text-2xl">{k.slip.item} {k.slip.strength} × {k.slip.quantity}</p>
      <p className="mt-1 text-muted-foreground">{k.slip.dose}</p>
      <p className="mt-2 font-mono text-sm">{k.slip.fills} fill{k.slip.fills > 1 ? "s" : ""}</p>
      <p className="mt-5 border-t-2 border-dashed border-foreground/30 pt-3 text-sm text-muted-foreground">{k.doctor}</p>
    </div>
  );
}
