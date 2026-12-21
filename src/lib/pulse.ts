/** One heartbeat (P, QRS, T) as a height at offset u (in beat widths) from the beat's centre. */
export function beat(u: number) {
  const g = (c: number, w: number) => Math.exp(-(((u - c) / w) ** 2));
  return 0.14 * g(-0.34, 0.06) - 0.16 * g(-0.06, 0.02) + 1 * g(0, 0.022) - 0.32 * g(0.05, 0.02) + 0.3 * g(0.3, 0.08);
}

/** Gentle rolling land for line i at x, time t. Bigger in the middle, calm at the edges. */
export function land(x: number, i: number, t: number, w: number) {
  const env = Math.exp(-(((x - w / 2) / (w * 0.33)) ** 2));
  const a = Math.sin(x * 0.0042 + i * 0.47 + t * 0.35) * Math.sin(x * 0.011 - t * 0.22 + i * 0.83);
  const b = Math.sin(x * 0.023 + i * 1.7 - t * 0.5) * 0.35;
  return Math.max(0, a + b) * env;
}
