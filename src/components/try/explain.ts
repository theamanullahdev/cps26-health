import type { VerdictData } from "@/components/trace/Verdict";
import type { TryContent } from "@/content/try";

/** Plain-words "what just happened", picked by the stage that decided. */
export function explainFor(v: VerdictData, e: TryContent["explain"]) {
  if (v.ai === "declined") return e.declined;
  if (v.ok) return v.source.includes("stranger") ? e.strangerOk : e.ok;
  const at = v.trace.blockedAt;
  return at && at in e ? e[at as keyof typeof e] : e.other;
}
