/** Words light up one after another as the panel scrolls in (reads --s from the panel). */
export function LitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="inline-block pr-[0.25em]"
            style={{ opacity: `clamp(0.15, calc(var(--s, 1) * ${words.length + 4} - ${i}), 1)` }}>
            {w}
          </span>
        ))}
      </span>
    </>
  );
}
