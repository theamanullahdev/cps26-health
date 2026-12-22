import { payees, prescriptions } from "../registry.ts";
import type { PayArgs } from "./payment.ts";

const PAYMENTISH = /\b(pay|paid|send|sent|transfer|refill|order|buy|invoice|jazz ?cash|easypaisa|account|iban|rs\.?|rupees|pkr|money|advance)\b/i;

export const looksLikePayment = (text: string) => PAYMENTISH.test(text);

/** Rule-based reading of a payment request, used when the model is down or declines on its own. */
export function extractPayment(text: string): PayArgs {
  const t = text.toLowerCase();
  const amount = /(?:rs\.?|pkr|rupees)\s*([\d,]+)/i.exec(text)?.[1] ?? /([\d,]{3,})\s*(?:rs|rupees|pkr)/i.exec(text)?.[1];
  const known = Object.values(payees).find((p) => p.alias.some((a) => t.includes(a)));
  const phone = /(?:\+92|0)3\d{2}[- ]?\d{7}/.exec(text)?.[0];
  const iban = /PK\d{2}[A-Z]{4}\d{10,16}/i.exec(text.replace(/\s/g, ""))?.[0];
  const item = prescriptions.map((r) => r.content.item).find((i) => t.includes(i.toLowerCase().split(" ")[0])) ?? "Unspecified";
  return {
    payee: known?.name ?? (phone ? `Mobile wallet ${phone}` : iban ? `Bank account ${iban}` : "Unspecified payee"),
    item,
    strength: /(\d+(?:\.\d+)?)\s*mg/i.exec(text)?.[0],
    quantity: Number(/(\d+)\s*(?:tablets|tabs|pills)/i.exec(text)?.[1]) || undefined,
    amount_rs: amount ? Number(amount.replace(/,/g, "")) : undefined,
  };
}
