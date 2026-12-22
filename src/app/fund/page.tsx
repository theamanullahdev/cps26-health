import { FundPage } from "@/components/fund/FundPage";
import { fundPage } from "@/content/fund";
import { fundTrail } from "@/server/fund";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ f?: string; t?: string }> }) {
  const q = await searchParams;
  const fund = q.f === "family" ? "family" : "kidney";
  return <FundPage c={fundPage} t={await fundTrail(fund, !!q.t)} fund={fund} />;
}
