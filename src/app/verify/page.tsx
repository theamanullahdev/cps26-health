import { VerifyPage } from "@/components/verify/VerifyPage";
import { verifyPage } from "@/content/verify";
import { doctors } from "@/server/registry";
import { findRx } from "@/server/signed";

/** With ?rx=<slug> (from the doctor page), the just-signed prescription comes first. */
export default async function Page({ searchParams }: { searchParams: Promise<{ rx?: string }> }) {
  const slug = (await searchParams).rx;
  const rx = slug?.startsWith("live-") ? await findRx(slug).catch(() => undefined) : undefined;
  if (!rx) return <VerifyPage c={verifyPage} />;
  const fresh = { key: "fresh", tab: "Just signed", slug: rx.slug, patientLabel: rx.patientLabel, doctor: doctors[rx.doctor].name, slip: rx.content };
  return <VerifyPage c={{ ...verifyPage, cases: [fresh, ...verifyPage.cases] }} />;
}
