import type { ConnectContent } from "@/content/connect";
import { ConnectStatus } from "./ConnectStatus";
import { CopyField } from "./CopyField";

const label = "text-xs font-bold uppercase tracking-wider text-muted-foreground";

/** How to plug your own assistant into Behest, and whether one is using it right now. */
export function ConnectPage({ c }: { c: ConnectContent }) {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-20 sm:px-8 lg:grid-cols-[1fr_24rem]">
      <div className="min-w-0">
        <p className="text-sm font-bold uppercase tracking-wider text-forest">{c.kicker}</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">{c.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{c.intro}</p>

        <p className={`mt-8 ${label}`}>{c.address.label}</p>
        <div className="mt-2"><CopyField path="/api/mcp" copy={c.address.copy} copied={c.address.copied} /></div>
        <p className="mt-2 font-mono text-xs text-muted-foreground">{c.address.note}</p>

        <h2 className="display mt-10 text-3xl">{c.stepsTitle}</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {c.apps.map((a) => (
            <div key={a.name} className="rounded-card border-2 border-foreground/15 bg-card p-4">
              <p className="font-bold">{a.name}</p>
              <ol className="mt-2 flex flex-col gap-1.5 text-sm">
                {a.steps.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="grid size-5 shrink-0 place-items-center rounded-sm bg-foreground text-xs font-bold text-background">{i + 1}</span>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{c.menuNote}</p>

        <h2 className="display mt-10 text-3xl">{c.promptsTitle}</h2>
        <ul className="mt-4 flex flex-col gap-2">
          {c.prompts.map((p) => (
            <li key={p.label} className="rounded-card border-2 border-foreground/15 bg-card p-3">
              <p className={label}>{p.label}</p>
              <p className="mt-1 font-mono text-sm">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <aside className="flex h-fit flex-col gap-6 lg:sticky lg:top-20">
        <ConnectStatus c={c} />
        <div>
          <p className={label}>{c.toolsTitle}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {c.tools.map((t) => (
              <li key={t.name} className="text-sm"><code className="font-mono font-bold">{t.name}</code><span className="block text-muted-foreground">{t.text}</span></li>
            ))}
          </ul>
        </div>
      </aside>
    </main>
  );
}
