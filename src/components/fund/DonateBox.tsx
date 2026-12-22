"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FundContent } from "@/content/fund";

/** Live donation: a real devnet transaction, then the page refreshes to show it in the trail. */
export function DonateBox({ fund, c }: { fund: string; c: FundContent["donate"] }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const give = async () => {
    setState("busy");
    const res = await fetch("/api/donate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fund, rs: 1000 }) }).catch(() => null);
    const r = await res?.json().catch(() => null);
    if (!res?.ok) { setState("error"); setMsg(r?.error ?? "Network error"); return; }
    setState("done"); router.replace(`/fund?f=${fund}&t=${Date.now()}`, { scroll: false });
  };
  return (
    <div className="rounded-card bg-lime p-4 text-ink">
      <p className="display text-xl">{c.title}</p>
      <p className="mt-1 text-sm">{c.body}</p>
      <Button size="xl" className="mt-3 w-full bg-ink text-lime hover:bg-ink/90" disabled={state === "busy"} onClick={give}>
        {state === "busy" ? c.busy : state === "done" ? c.done : c.button}
      </Button>
      {state === "error" && <p className="mt-2 text-sm font-bold">{msg}</p>}
    </div>
  );
}
