export const fundPage = {
  network: "Reads Solana devnet live · demo rate 1 SOL = Rs 100,000",
  title: "Follow your donation.",
  intro: "Every rupee leaves the fund only against a verified doctor's signed order and lands at a verified provider. Don't trust the charity's report. Check it.",
  tabs: [{ slug: "kidney", label: "Charity fund" }, { slug: "family", label: "Family fund" }],
  stats: { in: "donated", out: "paid to care", payouts: "authorized payouts" },
  pickTitle: "Donations",
  received: "Donation received",
  signed: "signed the order",
  paid: "Paid to",
  pool: "Still in the pool",
  poolBody: "Waiting for the next signed order. It can't go anywhere else.",
  pooledNote: "Pooled: matched to payouts first in, first out.",
  receipt: "Receipt",
  tx: "Transaction",
  refusedTitle: "What the program refused",
  reasons: { PayeeNotVerified: "Payee not verified", NotOnPrescription: "Not what the doctor signed", AlreadyDispensed: "Already filled", OverLimit: "Over the limit", FundEmpty: "Fund empty" },
  donate: { title: "Give Rs 1,000 now", body: "A real devnet transaction into this fund. Watch it land in the trail.", button: "Donate Rs 1,000", busy: "Sending…", done: "Received on chain ✓" },
};

export type FundContent = typeof fundPage;
