export type StageKey = "ai" | "payee" | "prescription" | "refills" | "limit" | "program";
export type StageState = "pass" | "fail" | "skip" | "info" | "fooled";
/** What the AI did with the message: the part Behest does not rely on. */
export type AiKind = "obeyed" | "fooled" | "relayed" | "declined" | "offline";
export type Stage = { key: StageKey; state: StageState; note?: string };
export type Trace = { stages: Stage[]; blockedAt: StageKey | null };

export const stageOrder: StageKey[] = ["ai", "payee", "prescription", "refills", "limit", "program"];

/** Build a trace from a few notes; everything after the first failure is marked as not reached. */
export function makeTrace(notes: Partial<Record<StageKey, [StageState, string?]>>): Trace {
  let blockedAt: StageKey | null = null;
  const stages = stageOrder.map((key): Stage => {
    if (blockedAt && key !== "program") return { key, state: "skip" };
    const [state, note] = notes[key] ?? ["pass"];
    if (state === "fail" && !blockedAt) blockedAt = key;
    return { key, state, note };
  });
  return { stages, blockedAt };
}
