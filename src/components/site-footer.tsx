import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/site/logo.png";
import { site } from "@/content/site";
import { navLinks } from "./site-header";

export function SiteFooter({ reserveHref = "/#reserve" }: { reserveHref?: string }) {
  const year = new Date().getFullYear();
  const item = "inline-flex min-h-11 items-center hover:text-gold-bright";
  return (
    <footer className="section-x border-t border-gold-line/25 bg-deep pt-18 pb-10">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-6 text-center">
        <Image src={logo} alt={site.name} sizes="160px" className="h-24 w-auto" />
        <p className="font-accent text-[22px] text-gold italic">{site.tagline}</p>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-[clamp(22px,4vw,48px)] font-display text-[13px] font-semibold tracking-[0.18em] uppercase">
          {navLinks.map((link) => <Link key={link.key} href={link.href} className={`${item} text-cream`}>{link.label}</Link>)}
          <Link href="/house-rules" className={`${item} text-cream`}>House rules</Link>
          <a href={reserveHref} className={`${item} text-gold`}>Make a reservation</a>
        </nav>
        <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm leading-[1.7] text-muted">
          <span>{site.address}</span>
          <span aria-hidden="true">·</span>
          <a href={`mailto:${site.email}`} className="text-muted">{site.email}</a>
          {site.phone && (
            <>
              <span aria-hidden="true">·</span>
              <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="text-muted">{site.phone}</a>
            </>
          )}
        </p>
        <p className="w-full border-t border-gold-line/15 pt-[22px] text-xs tracking-[0.1em] text-faint uppercase">© {year} {site.name}</p>
      </div>
    </footer>
  );
}
