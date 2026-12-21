import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";

type Case = VerifyContent["cases"][number];

/** The paper slip as the pharmacist sees it, with a scan line while the chain is checked. */
export function RxSlip({ k, scanning }: { k: Case; scanning: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-card border-2 border-foreground bg-card p-5">
      {scanning && <span className="a-scan absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-lime/40 to-transparent" />}
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">℞ {k.patient}</p>
      <p className={cn("display mt-3 text-2xl", k.key === "edited" && "underline decoration-wavy decoration-2")}>{k.item}</p>
      <p className="mt-2 font-mono text-sm">{k.refills}</p>
      <p className="mt-5 border-t-2 border-dashed border-foreground/30 pt-3 text-sm text-muted-foreground">{k.doctor}</p>
    </div>
  );
}
