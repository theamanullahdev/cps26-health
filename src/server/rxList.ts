import { chain } from "./chain/client.ts";
import { rxAddress } from "./chain/ids.ts";
import { doctors, prescriptions, type RxDef } from "./registry.ts";
import { liveRxs } from "./signed.ts";

export type RxRow = { slug: string; item: string; strength: string; quantity: number; patientLabel: string; doctor: string; fillsUsed: number; fillsTotal: number; issuedAt: string; account: string; live: boolean; slip: RxDef["content"] };

let cache: { at: number; rows: Promise<RxRow[]> } | null = null;

/** Every prescription account the program holds, newest first, matched to its readable content. Cached 8 s. */
export function rxList(): Promise<RxRow[]> {
  if (cache && Date.now() - cache.at < 8_000) return cache.rows;
  const rows = load();
  cache = { at: Date.now(), rows };
  rows.catch(() => { cache = null; });
  return rows;
}

async function load(): Promise<RxRow[]> {
  const [accounts, live] = await Promise.all([chain().program.account.prescription.all(), liveRxs()]);
  const known = new Map<string, RxDef>([...prescriptions, ...live].map((r) => [rxAddress(r.slug).toBase58(), r]));
  const liveSlugs = new Set(live.map((r) => r.slug));
  return accounts.flatMap(({ publicKey, account: a }) => {
    const r = known.get(publicKey.toBase58());
    if (!r) return []; // an older version of a demo prescription: on chain, but no readable copy kept
    return [{
      slug: r.slug, item: r.content.item, strength: r.content.strength, quantity: r.content.quantity, patientLabel: r.patientLabel,
      doctor: doctors[r.doctor].name, fillsUsed: a.fillsUsed, fillsTotal: a.fillsTotal, issuedAt: new Date(a.issuedAt.toNumber() * 1000).toISOString(),
      account: publicKey.toBase58(), live: liveSlugs.has(r.slug), slip: r.content,
    }];
  }).sort((x, y) => y.issuedAt.localeCompare(x.issuedAt));
}
