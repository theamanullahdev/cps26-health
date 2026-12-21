import type { HomeContent } from "@/content/home";
import { CounterPanel } from "./CounterPanel";
import { DoorsPanel } from "./DoorsPanel";
import { Finale } from "./Finale";
import { Hero } from "./Hero";
import { ProblemPanel } from "./ProblemPanel";
import { RailsPanel } from "./RailsPanel";
import { Ticker } from "./Ticker";
import { WhyPanel } from "./WhyPanel";

export function HomePage({ c, footer }: { c: HomeContent; footer: string }) {
  return (
    <main>
      <Hero c={c.hero} />
      <Ticker items={c.ticker.items} tag={c.ticker.tag} />
      <ProblemPanel c={c.problem} />
      <RailsPanel c={c.rails} />
      <DoorsPanel c={c.doors} />
      <CounterPanel c={c.counter} />
      <WhyPanel c={c.why} />
      <Finale c={c.finale} footer={footer} />
    </main>
  );
}
