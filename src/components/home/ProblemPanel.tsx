import type { HomeContent } from "@/content/home";
import { LitWords } from "./LitWords";
import { Panel } from "./Panel";
import { panelTitle } from "./styles";

export function ProblemPanel({ c }: { c: HomeContent["problem"] }) {
  return (
    <Panel label={c.label} tone="espresso">
      <h2 className={`${panelTitle} max-w-4xl`}><LitWords text={c.title} /></h2>
      <ol className="mt-10 grid border-t-2 border-background/25 md:grid-cols-3">
        {c.rows.map((r) => (
          <li key={r.n} className="border-b-2 border-background/25 py-5 md:border-b-0 md:border-r-2 md:px-5 md:first:pl-0 md:last:border-r-0">
            <span className="font-mono text-sm font-bold text-lime">{r.n}</span>
            <h3 className="display mt-2 text-2xl">{r.head}</h3>
            <p className="mt-2 text-background/75">{r.body}</p>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
