export const fundPage = {
  preview: "Preview: sample fund, no chain yet",
  fund: "Lahore Kidney Care Fund",
  title: "Follow your donation.",
  intro: "Every rupee leaves the fund only against a verified doctor's order and lands at a verified provider. You don't have to trust the charity's report. Check it.",
  stats: [
    { n: "Rs 4.2M", label: "raised" },
    { n: "1,318", label: "authorized payouts" },
    { n: "41", label: "requests refused" },
  ],
  pickTitle: "Your donations",
  donations: [
    {
      key: "d1", label: "Rs 5,000 · 12 Dec · card", steps: [
        { head: "Donation received", body: "Rs 5,000 by card, pooled in the fund", tag: "Settled · Stripe test" },
        { head: "Doctor's order", body: "Dr. Faisal Rana (nephrology, verified) signed 3 dialysis sessions for Patient #A19", tag: "Signature 9kP2…aQ1" },
        { head: "Authorization", body: "Behest program checked payee, order, sessions left, limit", tag: "Receipt 4mZt…x8Lr" },
        { head: "Paid to provider", body: "Rs 4,800 to City Dialysis Centre (verified) for session 2 of 3", tag: "Settled · Raast ref 2612…77" },
        { head: "Care delivered", body: "Centre confirmed the session; your remaining Rs 200 stays in the pool", tag: "Closed" },
      ],
    },
    {
      key: "d2", label: "Rs 20,000 · 3 Dec · USDC", steps: [
        { head: "Donation received", body: "≈ Rs 20,000 in USDC from abroad", tag: "Solana devnet tx 3Fv1…Pq" },
        { head: "Doctor's order", body: "Dr. Sana Malik (verified) ordered a kidney function panel for Patient #C07", tag: "Signature 2wQe…Jt5" },
        { head: "Authorization", body: "Behest program checked payee, order, limit", tag: "Receipt 8bNs…v2Hd" },
        { head: "Paid to provider", body: "Rs 6,500 to Model Diagnostic Lab (verified)", tag: "Settled · JazzCash sandbox" },
        { head: "Still in the pool", body: "Rs 13,500 waiting for the next signed order", tag: "Open" },
      ],
    },
  ],
  refusedTitle: "What the fund refused",
  refused: [
    "Payout to a personal JazzCash number claiming to be a hospital",
    "A second payment for a dialysis session already paid",
    "An order signed by a key that is not a verified doctor",
  ],
};

export type FundContent = typeof fundPage;
