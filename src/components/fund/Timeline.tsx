type Step = { head: string; body: string; tag: string };

/** A donation's path, drawn one stop at a time; the rail fills as each stop appears. */
export function Timeline({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="relative mt-2">
      {steps.map((s, i) => (
        <li key={s.head} className="a-fade relative grid grid-cols-[2.5rem_1fr] gap-3 pb-6 last:pb-0" style={{ animationDelay: `${i * 160}ms` }}>
          {i < steps.length - 1 && <span className="absolute left-[1.2rem] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-forest" aria-hidden="true" />}
          <span className="display grid size-10 place-items-center rounded-md bg-forest text-lime">{i + 1}</span>
          <div className="min-w-0 pt-1">
            <h3 className="text-lg font-bold">{s.head}</h3>
            <p className="text-muted-foreground">{s.body}</p>
            <p className="mt-1.5 inline-block break-all rounded-sm bg-secondary px-2 py-0.5 font-mono text-xs font-bold">{s.tag}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
