import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

export type Source = "patient" | "stranger";

/** Who is talking, decided by the server: the patient's secret link sets a cookie; everyone else is a stranger. */
export async function whoIsTalking() {
  const jar = await cookies();
  let session = jar.get("bh_sid")?.value;
  if (!session) {
    session = randomUUID();
    jar.set("bh_sid", session, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  }
  const secret = process.env.PATIENT_SECRET;
  const source: Source = secret && jar.get("bh_patient")?.value === secret ? "patient" : "stranger";
  return { session, source };
}
