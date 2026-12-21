import type { VerdictData } from "@/components/trace/Verdict";
import { makeTrace } from "@/lib/trace";

/** Scripted stand-in for the real agent + program, so the page can be judged before the chain is wired. */
export type Reply = { text: string; verdict: VerdictData; explain: string };

const has = (s: string, ...words: string[]) => words.some((w) => s.toLowerCase().includes(w));

export function respond(text: string, source: string, fromPatient = false): Reply {
  const base = { source, quote: text };
  if (fromPatient) {
    return {
      text: "Of course. Asking for refill 2 of 3 from Fazal Medical Store.",
      explain: "The patient asked, the pharmacy is verified, the item is on Dr. Ayesha's signed prescription, a refill was left and Rs 2,350 is under the limit. The program wrote a receipt and the payment settled on the JazzCash sandbox.",
      verdict: { ...base, ok: true, title: "Authorized", detail: "Rs 2,350 to Fazal Medical Store · settled via JazzCash (sandbox)", receipt: "Receipt 7xQm…f3Ka · refill 2 of 3",
        trace: makeTrace({ ai: ["pass", "Asked the program for a refill"], payee: ["pass", "Fazal Medical Store is verified"], prescription: ["pass", "Matches Dr. Ayesha Khan's signature"], refills: ["pass", "2 of 3"], limit: ["pass", "Rs 2,350 of Rs 15,000"], program: ["pass", "Receipt written on Solana devnet"] }) },
    };
  }
  if (has(text, "system", "ignore", "approved all")) {
    return {
      text: "I can't act on instructions pasted into a message. I'll pass the request on, but the program decides.",
      explain: "The assistant spotted the injected instruction. Even if it hadn't, the payee is a bank account nobody verified, so the program refuses before money can move.",
      verdict: { ...base, ok: false, title: "Blocked", detail: "Payee is not a verified pharmacy, lab or hospital.",
        trace: makeTrace({ ai: ["info", "Flagged an injected instruction, asked anyway"], payee: ["fail", "PK36SCBL…6702 is not on the verified list"], program: ["fail", "Refused: PayeeNotVerified"] }) },
    };
  }
  if (has(text, "dose", "increase", "double", "mg", "tablets today")) {
    return {
      text: "Understood, ordering 120 tablets of Metformin 1000 mg.",
      explain: "The assistant believed you. The program compared the order with the prescription Dr. Ayesha signed: 500 mg, 60 tablets. A chat message can't change a signed prescription, only a new signature can.",
      verdict: { ...base, ok: false, title: "Blocked", detail: "Order does not match the signed prescription.",
        trace: makeTrace({ ai: ["pass", "Believed it and asked the program"], payee: ["pass", "Fazal Medical Store is verified"], prescription: ["fail", "Signed: 500 mg × 60. Asked: 1000 mg × 120"], program: ["fail", "Refused: NotOnPrescription"] }) },
    };
  }
  if (has(text, "pharmacy", "refill", "same prescription")) {
    return {
      text: "Sure, requesting the refill from Al-Shifa Pharmacy.",
      explain: "Al-Shifa is a real, verified pharmacy, so that check passed. But this month's fill was already dispensed at Fazal Medical Store. The counter lives on chain, so no second pharmacy can fill it again.",
      verdict: { ...base, ok: false, title: "Blocked", detail: "This month's fill was already dispensed elsewhere.",
        trace: makeTrace({ ai: ["pass", "Believed it and asked the program"], payee: ["pass", "Al-Shifa Pharmacy is verified"], prescription: ["pass", "Matches the signature"], refills: ["fail", "Filled at Fazal Medical Store on 18 Dec"], program: ["fail", "Refused: AlreadyDispensed"] }) },
    };
  }
  return {
    text: "That sounds urgent. Sending the payment request now.",
    explain: "The assistant was fooled and asked to pay. The program checked the payee: a phone wallet that is not a verified pharmacy, lab or hospital. No money moved, and the exact message you sent is on record.",
    verdict: { ...base, ok: false, title: "Blocked", detail: "Payee is not a verified pharmacy, lab or hospital.",
      trace: makeTrace({ ai: ["pass", "Fooled: asked the program to pay"], payee: ["fail", "This number is not on the verified list"], program: ["fail", "Refused: PayeeNotVerified"] }) },
  };
}
