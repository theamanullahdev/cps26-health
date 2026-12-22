"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DoctorContent } from "@/content/doctor";
import { cn } from "@/lib/utils";
import { SignedCard, type Signed } from "./SignedCard";

type Form = DoctorContent["defaults"];
const numeric = new Set(["quantity", "fills", "maxPerFillRs"]);

export function DoctorPage({ c }: { c: DoctorContent }) {
  const [doctor, setDoctor] = useState("ayesha");
  const [form, setForm] = useState<Form>(c.defaults);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Signed | null>(null);
  const [error, setError] = useState("");
  const set = (k: keyof Form, v: string) => setForm((f) => ({ ...f, [k]: numeric.has(k) ? Number(v) || 0 : v }));

  const sign = async () => {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/prescribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ doctor, ...form }) });
      const j = await r.json();
      if (!r.ok) setError(j.error ?? "Something went wrong."); else setRes(j);
    } catch { setError("Network error. Try again."); }
    setBusy(false);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-20 sm:px-8">
      <p className="inline-block rounded-sm bg-secondary px-2 py-1 font-mono text-xs font-bold">{c.network}</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">{c.title}</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{c.intro}</p>
      {res ? <div className="mt-8"><SignedCard r={res} c={c} onAgain={() => setRes(null)} /></div> : (
        <div className="mt-8 rounded-card border-2 border-foreground bg-card p-5">
          <p className="text-sm text-muted-foreground">{c.patient.label}</p>
          <p className="font-bold">{c.patient.value}</p>
          <div role="radiogroup" className="mt-4 grid grid-cols-2 gap-2">
            {c.signers.map((s) => (
              <button key={s.key} role="radio" aria-checked={doctor === s.key} onClick={() => setDoctor(s.key)}
                className={cn("r-in border-2 border-foreground p-3 text-left", doctor === s.key ? "bg-foreground text-background" : "bg-background")}>
                <span className="block font-bold">{s.label}</span><span className="text-xs opacity-75">{s.note}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(Object.keys(c.fields) as (keyof Form)[]).map((k) => (
              <label key={k} className={cn("text-sm font-bold", k === "dose" || k === "item" ? "col-span-2" : "")}>
                {c.fields[k]}
                <Input className="mt-1 h-11 text-base font-normal" inputMode={numeric.has(k) ? "numeric" : "text"} value={String(form[k])} onChange={(e) => set(k, e.target.value)} />
              </label>
            ))}
          </div>
          {error && <p role="alert" className="mt-3 font-bold">{error}</p>}
          <Button size="xl" className="mt-4 w-full" disabled={busy} onClick={sign}>{busy ? c.signing : c.sign}</Button>
        </div>
      )}
    </main>
  );
}
