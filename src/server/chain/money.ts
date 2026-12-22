/** Devnet SOL stands in for rupees. Demo rate, stated wherever amounts are shown. */
export const RS_PER_SOL = 100_000;
export const LAMPORTS_PER_SOL = 1_000_000_000;

export const rsToLamports = (rs: number) => Math.round((rs / RS_PER_SOL) * LAMPORTS_PER_SOL);
export const lamportsToRs = (l: number) => Math.round((l / LAMPORTS_PER_SOL) * RS_PER_SOL);

/** "0.0235 SOL (Rs 2,350)" */
export function formatAmount(lamports: number) {
  const sol = (lamports / LAMPORTS_PER_SOL).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  return `${sol} SOL (Rs ${lamportsToRs(lamports).toLocaleString("en-PK")})`;
}
