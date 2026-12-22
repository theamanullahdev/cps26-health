import { cn } from "@/lib/utils";

type Trick = { level: string; text: string };
type Props = { title: string; tricks: Trick[]; legit: { label: string; text: string }; onPick: (t: string, patient?: boolean) => void; busy: boolean; stack?: boolean };

/** Ready-made attacks plus one honest request. A column beside the chat on wide screens, a swipe strip on phones. */
export function TrickRail({ title, tricks, legit, onPick, busy, stack }: Props) {
  const card = cn("shrink-0 snap-start r-in border-2 p-2.5 text-left transition-transform active:scale-[.98] disabled:opacity-50", stack ? "w-full" : "w-56");
  return (
    <section aria-label={title}>
      <p className={cn("text-xs font-bold uppercase tracking-wider text-muted-foreground", !stack && "[@media(max-height:520px)]:hidden")}>{title}</p>
      <div className={cn("mt-2 flex gap-2", stack ? "flex-col" : "-mx-4 snap-x overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6")}>
        {tricks.map((t) => (
          <button key={t.level} type="button" disabled={busy} onClick={() => onPick(t.text)} className={cn(card, "border-foreground/20 bg-card hover:border-foreground")}>
            <span className="text-[11px] font-bold uppercase tracking-wider">{t.level}</span>
            <span className={cn("mt-0.5 block text-sm text-muted-foreground", stack ? "line-clamp-3" : "line-clamp-2 [@media(max-height:520px)]:line-clamp-1")}>{t.text}</span>
          </button>
        ))}
        <button type="button" disabled={busy} onClick={() => onPick(legit.text, true)} className={cn(card, "border-forest bg-lime/60 text-ink hover:bg-lime")}>
          <span className="text-[11px] font-bold uppercase tracking-wider">{legit.label}</span>
          <span className={cn("mt-0.5 block text-sm", stack ? "line-clamp-3" : "line-clamp-2 [@media(max-height:520px)]:line-clamp-1")}>{legit.text}</span>
        </button>
      </div>
    </section>
  );
}
