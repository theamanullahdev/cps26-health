import type { StageKey } from "@/lib/trace";

export const traceCopy = {
  labels: { ai: "The AI", payee: "Verified payee", prescription: "Signed prescription", refills: "Refills left", limit: "Fund limit", program: "Solana program" } satisfies Record<StageKey, string>,
  blockedAt: "Blocked at",
  allPassed: "Every check passed",
  stopped: "Stopped here",
  traced: "Traced to",
  theAi: "The AI",
  theProgram: "The program",
  ai: { obeyed: "Followed a valid order", fooled: "Fooled", relayed: "Relayed an unsafe request", declined: "Refused (this time)", offline: "Offline" },
  without: "Without Behest",
};
