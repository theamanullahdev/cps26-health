import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { PageLoader } from "@/components/loader/PageLoader";
import { SiteNav } from "@/components/nav/SiteNav";
import { site } from "@/content/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"], display: "swap" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = { title: `${site.name}: ${site.tagline}`, description: site.description };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#efeee2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plex.variable}`}>
      <body>
        <SiteNav name={site.name} items={site.nav} more={site.more} />
        <PageLoader />
        {children}
      </body>
    </html>
  );
}
