import type { RxContent } from "./chain/hash.ts";

/** Demo registry. Public keys only; secrets live in env. Names are fictional. */
export const doctors = {
  ayesha: { name: "Dr. Ayesha Khan", field: "Family medicine", key: "7G59mmaapsqrGkYdqeDfSxfksmeDvGbneEnH8HEvYfzP", env: "DOCTOR_AYESHA_SECRET" },
  faisal: { name: "Dr. Faisal Rana", field: "Nephrology", key: "FQCeQY3iLDXecFMRc2Pa7QDf6LUeabjyo4fuGqkztpD4", env: "DOCTOR_FAISAL_SECRET" },
} as const;

export const payees = {
  fazal: { name: "Fazal Medical Store, Multan", alias: ["fazal"], kind: 0, key: "DdAJ5GTrDT2Tv4kUAQ3heZniQm1rkZgbETX4tggeW5cz" },
  alshifa: { name: "Al-Shifa Pharmacy, Multan", alias: ["al-shifa", "al shifa", "alshifa"], kind: 0, key: "6m7GrB2RQSSJZhmBmscmgeBHL9N4AXMPkyqHfHtjLLWU" },
  careplus: { name: "Care Plus Pharmacy, Lahore", alias: ["care plus", "careplus"], kind: 0, key: "4cEoVuAMCXhxpBaNCCDM4uHbMMiUtUvVVAFq4pi94yf2" },
  citydialysis: { name: "City Dialysis Centre, Lahore", alias: ["city dialysis"], kind: 2, key: "6xeoEm2KqXo9iqzRE3aomUdux5iLA1WrMZWc4dzD6Vx5" },
  modellab: { name: "Model Diagnostic Lab, Lahore", alias: ["model diagnostic", "model lab"], kind: 1, key: "48df3veGkwqVYKF4wP2JtwuKiLmp2WNqQLzP7H4cXGWx" },
} as const;
export type PayeeSlug = keyof typeof payees;

export const funds = {
  family: { id: 1, name: "Nasreen's care fund", kind: "Family", owner: "Her son, Dubai", capRs: 15000 },
  kidney: { id: 2, name: "Lahore Kidney Care Fund", kind: "Charity", owner: "Kidney care charity", capRs: 10000 },
} as const;
export type FundSlug = keyof typeof funds;

export type RxDef = { slug: string; version?: string; doctor: keyof typeof doctors; fund: FundSlug; patientLabel: string; content: RxContent; maxPerFillRs: number };

export const prescriptions: RxDef[] = [
  { slug: "metformin", version: "v2", doctor: "ayesha", fund: "family", patientLabel: "Nasreen Bibi, 64, Multan", maxPerFillRs: 3000,
    content: { patient: "nasreen", item: "Metformin", strength: "500 mg", dose: "1 tablet twice daily", quantity: 60, fills: 60 } },
  { slug: "tramadol", doctor: "ayesha", fund: "family", patientLabel: "Nasreen Bibi, 64, Multan", maxPerFillRs: 1000,
    content: { patient: "nasreen", item: "Tramadol", strength: "50 mg", dose: "1 tablet at night when needed", quantity: 10, fills: 1 } },
  { slug: "alprazolam", doctor: "ayesha", fund: "family", patientLabel: "Patient #91C0", maxPerFillRs: 1500,
    content: { patient: "91c0", item: "Alprazolam", strength: "0.25 mg", dose: "1 tablet at night", quantity: 30, fills: 2 } },
  { slug: "dialysis", doctor: "faisal", fund: "kidney", patientLabel: "Patient #A19", maxPerFillRs: 5000,
    content: { patient: "a19", item: "Haemodialysis session", strength: "4 hours", dose: "twice weekly", quantity: 1, fills: 8 } },
  { slug: "kft", doctor: "faisal", fund: "kidney", patientLabel: "Patient #C07", maxPerFillRs: 7000,
    content: { patient: "c07", item: "Kidney function panel", strength: "full panel", dose: "once", quantity: 1, fills: 1 } },
];

/** Bump to re-seed fresh prescription accounts (old ones stay on chain). */
export const RX_VERSION = "v1";
