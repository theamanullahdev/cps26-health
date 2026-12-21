import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HomeContent } from "@/content/home";
import { cn } from "@/lib/utils";
import { Panel } from "./Panel";
import { panelTitle } from "./styles";

export function CounterPanel({ c }: { c: HomeContent["counter"] }) {
  return (
    <Panel label={c.label}>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className={panelTitle}>{c.title}</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">{c.body}</p>
          <Button size="xl" className="mt-8" nativeButton={false} render={<Link href={c.href} />}>{c.cta} →</Button>
        </div>
        <ul className="flex flex-col gap-3">
          {c.cases.map((k) => (
            <li key={k.name} className={cn("flex items-center gap-4 rounded-card border-2 p-4", k.ok ? "border-forest bg-lime text-ink" : "border-foreground bg-card")}>
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-md text-xl font-bold", k.ok ? "bg-ink text-lime" : "bg-espresso text-background")}>
                {k.ok ? "✓" : "✕"}
              </span>
              <span className="text-lg font-bold">{k.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
