export const doctorPage = {
  network: "Signs on Solana devnet · demo key held by the server",
  title: "Sign a prescription",
  intro: "The doctor signs with their key. Only a fingerprint goes on chain; from then on no chat message, AI or pharmacy can change it.",
  patient: { label: "Patient", value: "Nasreen Bibi, 64, Multan" },
  signers: [
    { key: "ayesha", label: "Dr. Ayesha Khan", note: "Verified key" },
    { key: "unknown", label: "Unknown key", note: "Never registered: a forger" },
  ],
  fields: { item: "Medicine", strength: "Strength", dose: "Dose", quantity: "Quantity", fills: "Fills", maxPerFillRs: "Max per fill (Rs)" },
  defaults: { item: "Amlodipine", strength: "5 mg", dose: "1 tablet every morning", quantity: 30, fills: 3, maxPerFillRs: 800 },
  sign: "Sign and anchor",
  signing: "Signing on Solana…",
  okTitle: "Anchored on Solana",
  okBody: "Signed by a verified doctor. Pharmacies can now check it, and the assistant can pay for it, but only as written.",
  noTitle: "BLOCKED",
  noBody: "This key is not a verified doctor. The program refused to record the prescription.",
  explorer: "See it on Solana Explorer ↗",
  check: "Check it at the pharmacy →",
  tryIt: "Now ask the assistant to refill it →",
  again: "Sign another",
};
export type DoctorContent = typeof doctorPage;
