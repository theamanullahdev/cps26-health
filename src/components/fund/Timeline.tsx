import type { FundContent } from "@/content/fund";
import type { DonationTrail } from "@/server/fund";
import { Proof } from "./Proof";

type Stop = { head: string; body: string; proof?: { label: string; href: string } };

/** One donation's path: in, each doctor-signed payout it funded, and what is still waiting. */
export function Timeline({ d, c }: { d: DonationTrail; c: FundContent }) {
  const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
  const stops: Stop[] = [
    { head: `${c.received}: ${rs(d.rs)}`, body: `${d.donor} · ${d.rail}`, proof: d.tx ? { label: c.tx, href: `https://explorer.solana.com/tx/${d.tx}?cluster=devnet` } : undefined },
    ...d.uses.map((u) => ({
      head: `${c.paid} ${u.payee}: ${rs(u.rs)}`,
      body: `${u.doctor} ${c.signed}: ${u.item} for ${u.patient} · ${u.rail}`,
      proof: { label: c.receipt, href: `https://explorer.solana.com/address/${u.receipt}?cluster=devnet` },
    })),
  ];
  if (d.leftRs > 0) stops.push({ head: `${c.pool}: ${rs(d.leftRs)}`, body: c.poolBody });
  return (
    <ol className="relative mt-2">
      {stops.map((s, i) => (
        <li key={i} className="a-fade relative grid grid-cols-[2.5rem_1fr] gap-3 pb-6 last:pb-0" style={{ animationDelay: `${i * 140}ms` }}>
          {i < stops.length - 1 && <span className="absolute left-[1.2rem] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-forest" aria-hidden="true" />}
          <span className="display grid size-10 place-items-center rounded-md bg-forest text-lime">{i + 1}</span>
          <div className="min-w-0 pt-1">
            <h3 className="text-lg font-bold">{s.head}</h3>
            <p className="text-muted-foreground">{s.body}</p>
            {s.proof && <Proof {...s.proof} />}
          </div>
        </li>
      ))}
    </ol>
  );
}
