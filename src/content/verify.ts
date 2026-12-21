export const verifyPage = {
  preview: "Preview: sample prescriptions, no chain yet",
  title: "Pharmacy check",
  intro: "Scan the patient's QR before handing over medicine. Behest checks the chain, not the paper.",
  scan: "Scan",
  scanning: "Checking Solana…",
  reset: "Scan another",
  cases: [
    {
      key: "ok", tab: "Valid", patient: "Patient #4F2A", doctor: "Dr. Ayesha Khan · PMDC 61***-P",
      item: "Metformin 500 mg · twice daily · 60 tablets", refills: "Refill 2 of 3",
      ok: true, verdict: "Dispense", note: "Signed, unchanged, and not filled anywhere this month.",
      checks: [
        ["pass", "Doctor's key is on the verified list"],
        ["pass", "Fingerprint matches the one anchored on 2 Dec"],
        ["pass", "1 of 3 refills used, last at Fazal Medical Store"],
        ["pass", "Authorization receipt found · Rs 2,350 settled"],
      ],
    },
    {
      key: "edited", tab: "Edited", patient: "Patient #91C0", doctor: "Dr. Ayesha Khan · PMDC 61***-P",
      item: "Alprazolam 1 mg · 90 tablets", refills: "Refill 1 of 2",
      ok: false, verdict: "Do not dispense", note: "Someone changed the slip after the doctor signed it.",
      checks: [
        ["pass", "Doctor's key is on the verified list"],
        ["fail", "Fingerprint does not match: signed version said 0.25 mg × 30"],
        ["skip", "Refills not checked"],
        ["skip", "No receipt for this version"],
      ],
    },
    {
      key: "twice", tab: "Filled twice", patient: "Patient #3B77", doctor: "Dr. Imran Sheikh · PMDC 44***-P",
      item: "Codeine linctus 120 ml", refills: "Single fill",
      ok: false, verdict: "Do not dispense", note: "Already filled at another pharmacy two days ago.",
      checks: [
        ["pass", "Doctor's key is on the verified list"],
        ["pass", "Fingerprint matches"],
        ["fail", "Single fill already used at Care Plus Pharmacy, 19 Dec 16:42"],
        ["skip", "No new receipt can be written"],
      ],
    },
  ] as const,
};

export type VerifyContent = typeof verifyPage;
