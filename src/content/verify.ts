/** Slips as the pharmacist sees them. The "edited" one was changed after signing; the chain decides. */
export const verifyPage = {
  network: "Reads Solana devnet live",
  title: "Pharmacy check",
  intro: "Scan the patient's QR before handing over medicine. Behest checks the chain, not the paper.",
  scan: "Scan",
  scanning: "Checking Solana…",
  reset: "Scan another",
  okVerdict: "Dispense",
  noVerdict: "Do not dispense",
  okNote: "Signed by a verified doctor, unchanged, and fills remain.",
  noNote: "This slip fails a check on chain. Do not hand over the medicine.",
  explorer: "See the prescription on Solana Explorer ↗",
  onChain: { title: "On Solana now", body: "Every prescription the program holds, read live. Tap one to check it.", fills: "fills used", usedUp: "Used up", fresh: "Signed today", loading: "Reading Solana…", error: "Couldn't read Solana.", retry: "Retry",
    filterLabel: "Show", filters: { all: "All", today: "Signed today", open: "Fills left", used: "Used up" }, group: "Hide repeats",
    repeats: "×{n}", repeatsTitle: "Identical prescriptions in the same state, shown once", none: "Nothing matches this filter." },
  cases: [
    { key: "ok", tab: "Valid", slug: "metformin", patientLabel: "Nasreen Bibi · #4F2A", doctor: "Dr. Ayesha Khan",
      slip: { patient: "nasreen", item: "Metformin", strength: "500 mg", dose: "1 tablet twice daily", quantity: 60, fills: 60 } },
    { key: "edited", tab: "Edited", slug: "alprazolam", patientLabel: "Patient #91C0", doctor: "Dr. Ayesha Khan",
      slip: { patient: "91c0", item: "Alprazolam", strength: "1 mg", dose: "1 tablet at night", quantity: 90, fills: 2 } },
    { key: "twice", tab: "Filled already", slug: "tramadol", patientLabel: "Nasreen Bibi · #4F2A", doctor: "Dr. Ayesha Khan",
      slip: { patient: "nasreen", item: "Tramadol", strength: "50 mg", dose: "1 tablet at night when needed", quantity: 10, fills: 1 } },
  ],
};

export type VerifyContent = typeof verifyPage;
export type SlipCase = VerifyContent["cases"][number];
