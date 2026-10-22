import type { Metadata } from "next";
import { Chivo, Chivo_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { env } from "@/lib/env";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

// Chivo for headings and text, Chivo Mono for the drawing labels.
const chivo = Chivo({ variable: "--font-chivo", subsets: ["latin", "latin-ext"] });
const chivoMono = Chivo_Mono({ variable: "--font-chivo-mono", subsets: ["latin", "latin-ext"] });

// Pages render on first visit and are cached for a day, then refreshed in the background.
export const revalidate = 86400;

// No canonical here: every page sets its own (lib/site.ts pageMeta), so none can inherit the homepage's.
export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: { default: `${SITE_NAME}: local businesses, surveyed and ranked`, template: `%s | ${SITE_NAME}` },
  description: "A free survey of local businesses by city, category and neighbourhood, ranked by rating and review count. No paid placement.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${chivo.variable} ${chivoMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
