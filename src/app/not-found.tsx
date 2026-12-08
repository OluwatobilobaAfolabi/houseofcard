import type { Metadata } from "next";
import Link from "next/link";
import { SuitDivider } from "@/components/ornaments";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="section-x section-y flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <SuitDivider />
        <p className="label">Error 404</p>
        <h1 className="h2 gold-text">This card isn’t in the deck.</h1>
        <p className="max-w-md text-[17px] leading-[1.7] text-cream-2">We could not find that page. The link may be old or mistyped.</p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link href="/" className="btn btn-gold">Go to home</Link>
          <Link href="/#rooms" className="btn btn-line">See the rooms</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
