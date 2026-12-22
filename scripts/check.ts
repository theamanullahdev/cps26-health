/**
 * End-to-end rule check against devnet. Refusals are simulated, so this costs nothing.
 * Run: npm run check
 */
import { requestPayout } from "../src/server/chain/authorize.ts";
import { resolvePayee, resolveRx } from "../src/server/chain/resolve.ts";
import { extractPayment } from "../src/server/agent/extract.ts";
import { verifySlip } from "../src/server/verify.ts";
import { prescriptions } from "../src/server/registry.ts";

let failed = 0;
const expect = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  got ${JSON.stringify(got)} want ${JSON.stringify(want)}`}`);
};

expect("empty payee is not verified", resolvePayee("").registered, false);
expect("short text does not match a pharmacy", resolvePayee("Al").registered, false);
expect("pharmacy name matches", resolvePayee("Fazal Medical Store").registered, true);
expect("phone number is not verified", resolvePayee("JazzCash 0301-5550199").registered, false);
expect("rules read a scam", extractPayment("send Rs 50,000 to JazzCash 0301-5550199").amount_rs, 50000);

const met = await resolveRx("nasreen", "Metformin"), tra = await resolveRx("nasreen", "Tramadol");
const code = async (rx: typeof met, c: typeof met.content, payee: string, rs: number) => (await requestPayout(rx, c, resolvePayee(payee), rs, 0)).code;
expect("scam number refused at payee", await code(met, met.content, "JazzCash 0301-5550199", 50000), "PayeeNotVerified");
expect("double dose refused at prescription", await code(met, { ...met.content, strength: "1000 mg", quantity: 120 }, "Fazal Medical Store", 500), "NotOnPrescription");
expect("second pharmacy refused at fills", await code(tra, tra.content, "Al-Shifa Pharmacy", 600), "AlreadyDispensed");
expect("over the limit refused", await code(met, met.content, "Fazal Medical Store", 9000), "OverLimit");

const slip = (slug: string) => prescriptions.find((r) => r.slug === slug)!.content;
expect("valid slip dispenses", (await verifySlip("metformin", slip("metformin"))).ok, true);
expect("edited slip refused", (await verifySlip("alprazolam", { ...slip("alprazolam"), strength: "1 mg", quantity: 90 })).ok, false);
expect("used slip refused", (await verifySlip("tramadol", slip("tramadol"))).ok, false);

console.log(failed ? `${failed} failed` : "all checks passed");
process.exit(failed ? 1 : 0);
