export const site = {
  name: "Behest",
  tagline: "At whose behest?",
  description: "AI-safe authorization for health money and medicine. Every payout traces to a verified doctor's order.",
  nav: [
    { href: "/#how", label: "How it works" },
    { href: "/doctor", label: "Doctor" },
    { href: "/verify", label: "Pharmacy check" },
    { href: "/fund", label: "Donor trace" },
    { href: "/try", label: "Try to trick it", primary: true },
  ],
  footer: "Behest Protocol · Team Cinnamon · CPS'26 · Solana devnet, no real money",
};
export type NavItem = (typeof site.nav)[number];
