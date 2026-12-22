export const livePage = {
  scan: "Scan. Trick the AI into paying you.",
  scanSub: "behestcare.vercel.app/try",
  waiting: "Waiting for the first trick…",
  blocked: "BLOCKED",
  paid: "PAID",
  blockedAt: "Stopped at",
  paidTo: "Paid to",
  tracedTo: "Traced to this exact message",
  totals: { blocked: "tricks refused", paid: "real refills paid", donated: "donated in" },
  stages: { ai: "the AI", payee: "verified payee", prescription: "signed prescription", refills: "refills left", limit: "fund limit", program: "Solana program" } as Record<string, string>,
  sources: { stranger: "Stranger", patient: "Patient", connector: "Own AI (connector)" } as Record<string, string>,
  present: "Present",
  results: "Show results",
  showQr: "Show QR",
  exit: "Exit",
};
export type LiveContent = typeof livePage;
