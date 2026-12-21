import { HomePage } from "@/components/home/HomePage";
import { home } from "@/content/home";
import { site } from "@/content/site";

export default function Page() {
  return <HomePage c={home} footer={site.footer} />;
}
