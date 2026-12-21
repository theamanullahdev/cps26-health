type Props = { items: string[]; tag: string };

/** A band of struck-through scam lines, each stamped with the verdict. */
export function Ticker({ items, tag }: Props) {
  const loop = [...items, ...items];
  return (
    <div className="relative z-10 overflow-hidden border-y-2 border-foreground bg-foreground py-3 text-background" aria-hidden="true">
      <div className="a-slide flex w-max gap-8 whitespace-nowrap">
        {loop.map((t, i) => (
          <span key={i} className="flex items-center gap-3">
            <span className="font-mono text-sm line-through decoration-lime decoration-2 sm:text-base">{t}</span>
            <span className="rounded-sm bg-lime px-1.5 py-0.5 text-[11px] font-bold uppercase text-ink">{tag}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
