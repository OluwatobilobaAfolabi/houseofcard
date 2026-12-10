import type { Metadata, Viewport } from "next";
import { InlineScript } from "@/components/inline-script";
import { site } from "@/content/site";
import { intro } from "@/lib/intro";
import { siteUrl } from "@/lib/site-url";
import { fontVariables } from "./fonts";
import "./globals.css";

const title = `${site.name} | Serviced apartments and studios in ${site.area}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: title, template: `%s | ${site.name}` },
  description: `${site.tagline}. ${site.description}`,
  openGraph: {
    type: "website", siteName: site.name, locale: "en_NG",
    title, description: `${site.tagline}. ${site.description}`,
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = { themeColor: "#0a0908", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The intro script adds a class to <html> before React starts, so React should keep it.
    <html lang="en-NG" data-scroll-behavior="smooth" className={fontVariables} suppressHydrationWarning>
      <body id="top">
        <InlineScript html={`(${intro.toString()})(${JSON.stringify(site.name)})`} />
        <a href="#main" className="btn btn-gold fixed top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
