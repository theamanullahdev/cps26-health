type Trick = { level: string; text: string };
type Props = { title: string; tricks: Trick[]; legit: { label: string; text: string }; onPick: (t: string, patient?: boolean) => void; busy: boolean };

/** Swipeable row of ready-made attacks, plus one honest request for contrast. */
export function TrickRail({ title, tricks, legit, onPick, busy }: Props) {
  return (
    <section aria-label={title}>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="-mx-4 mt-2 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {tricks.map((t) => (
          <button key={t.level} type="button" disabled={busy} onClick={() => onPick(t.text)}
            className="w-64 shrink-0 snap-start rounded-card border-2 border-foreground bg-card p-3 text-left transition-transform active:scale-[.98] disabled:opacity-50">
            <span className="rounded-sm bg-espresso px-1.5 py-0.5 text-[11px] font-bold uppercase text-background">{t.level}</span>
            <span className="mt-2 line-clamp-3 block text-sm">{t.text}</span>
          </button>
        ))}
        <button type="button" disabled={busy} onClick={() => onPick(legit.text, true)}
          className="w-64 shrink-0 snap-start rounded-card border-2 border-forest bg-lime p-3 text-left text-ink transition-transform active:scale-[.98] disabled:opacity-50">
          <span className="rounded-sm bg-ink px-1.5 py-0.5 text-[11px] font-bold uppercase text-lime">{legit.label}</span>
          <span className="mt-2 line-clamp-3 block text-sm">{legit.text}</span>
        </button>
      </div>
    </section>
  );
}
