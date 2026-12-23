export const site = {
  name: "Behest",
  tagline: "At whose behest?",
  /** The one QR destination everywhere: the live chat, never localhost. */
  tryUrl: "https://behestcare.vercel.app/try",
  description: "AI-safe authorization for health money and medicine. Every payout traces to a verified doctor's order.",
  // at: the screen width from which a link sits in the bar; below it, it moves into "More". Phones list everything in the menu.
  nav: [
    { href: "/#how", label: "How it works", at: "xl" },
    { href: "/doctor", label: "Doctor", at: "md" },
    { href: "/verify", label: "Pharmacy check", at: "md" },
    { href: "/fund", label: "Donor trace", at: "lg" },
    { href: "/connect", label: "Connect your AI", at: "lg" },
    { href: "/live", label: "Live board", at: "xl" },
    { href: "/try", label: "Try to trick it", primary: true, at: "md" },
  ],
  more: "More",
  footer: "Behest Protocol · Team Cinnamon · CPS'26 · Solana devnet, no real money",
};
export type NavItem = (typeof site.nav)[number];
