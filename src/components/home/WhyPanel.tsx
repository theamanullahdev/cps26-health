"use client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { HomeContent } from "@/content/home";
import { Panel } from "./Panel";
import { panelTitle } from "./styles";

export function WhyPanel({ c }: { c: HomeContent["why"] }) {
  return (
    <Panel label={c.label} tone="espresso">
      <h2 className={panelTitle}>{c.title}</h2>
      <Accordion className="mt-8 border-t-2 border-background/25">
        {c.faq.map((f) => (
          <AccordionItem key={f.q} value={f.q} className="border-b-2 border-background/25">
            <AccordionTrigger className="min-h-16 items-center py-4 text-lg font-bold hover:no-underline sm:text-xl **:data-[slot=accordion-trigger-icon]:size-6 **:data-[slot=accordion-trigger-icon]:text-lime">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-base text-background/80 sm:text-lg">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Panel>
  );
}
