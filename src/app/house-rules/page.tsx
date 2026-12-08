import type { Metadata } from "next";
import Link from "next/link";
import { SuitDivider } from "@/components/ornaments";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { houseRules } from "@/content/house-rules";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "House rules",
  description: `The rules for staying at ${site.name} in ${site.area}.`,
  alternates: { canonical: "/house-rules" },
};

export default function HouseRulesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="section-x section-y">
        <div className="mx-auto flex max-w-[820px] flex-col gap-12">
          <div className="flex flex-col items-center gap-5 text-center">
            <SuitDivider />
            <p className="label">Before you stay</p>
            <h1 className="h2">House rules</h1>
            {site.checkIn && site.checkOut && <p className="text-muted">Check-in {site.checkIn} · Check-out {site.checkOut}</p>}
          </div>
          <ol className="flex flex-col gap-5">
            {houseRules.map((rule, i) => (
              <li key={rule.title} className="panel flex flex-col gap-3 p-[clamp(22px,3vw,32px)]">
                <h2 className="flex items-baseline gap-4 font-display text-xl font-semibold tracking-[0.04em]">
                  <span aria-hidden="true" className="text-gold">{i + 1}</span>{rule.title}
                </h2>
                <p className="leading-[1.75] text-cream-2">{rule.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/#reserve" className="btn btn-gold self-center">Book your stay</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
