type Props = { text: string; delay?: number; step?: number };

/** Letters rise out of a mask one by one. Screen readers get the plain text. */
export function RiseText({ text, delay = 0, step = 40 }: Props) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, wi) => (
          <span key={wi} className="mr-[0.26em] inline-block overflow-hidden pb-[0.12em] align-bottom last:mr-0">
            {[...word].map((ch, ci) => (
              <span key={ci} className="a-up inline-block" style={{ animationDelay: `${delay + n++ * step}ms` }}>{ch}</span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
