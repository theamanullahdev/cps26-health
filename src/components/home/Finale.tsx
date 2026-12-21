import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Qr } from "@/components/ui-kit/Qr";
import type { HomeContent } from "@/content/home";

export function Finale({ c, footer }: { c: HomeContent["finale"]; footer: string }) {
  return (
    <section className="relative z-10 bg-lime px-5 pb-8 pt-20 text-ink sm:px-10">
      <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="display text-[3.2rem] sm:text-8xl">{c.title}</h2>
          <p className="mt-4 max-w-xl text-lg sm:text-xl">{c.body}</p>
          <ol className="mt-6 flex flex-col gap-2 sm:flex-row sm:gap-6">
            {c.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2 font-bold">
                <span className="grid size-7 place-items-center rounded-sm bg-ink text-sm text-lime">{i + 1}</span>{s}
              </li>
            ))}
          </ol>
          <Button size="xl" className="mt-8 bg-ink text-lime hover:bg-ink/90" nativeButton={false} render={<Link href={c.href} />}>{c.cta} →</Button>
        </div>
        <div className="hidden rounded-card bg-ink p-3 [--pad:12px] md:block">
          <Qr path={c.href} label={c.qrLabel} className="r-in size-56 overflow-hidden bg-white" />
          <p className="mt-2 text-center text-sm font-bold uppercase tracking-wider text-lime">{c.qrLabel}</p>
        </div>
      </div>
      <p className="mx-auto mt-16 max-w-6xl border-t-2 border-ink/30 pt-5 text-sm font-bold">{footer}</p>
    </section>
  );
}
