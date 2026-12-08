import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/site/logo.png";
import { site } from "@/content/site";
import { Suit } from "./icons";
import { PhoneMenu } from "./phone-menu";

export type NavKey = "home" | "rooms" | "restaurant";

export const navLinks: { key: NavKey; label: string; href: string }[] = [
  { key: "home", label: "Home", href: "/" },
  { key: "rooms", label: "Rooms", href: "/#rooms" },
  { key: "restaurant", label: "Restaurant", href: "/#restaurant" },
];

export function SiteHeader({ current, reserveHref = "/#reserve" }: { current?: NavKey; reserveHref?: string }) {
  return (
    <header className="section-x relative mx-auto flex w-full max-w-[1360px] items-center justify-between gap-8 border-b border-gold-line/28 py-[22px]">
      <Link href="/" aria-label={`${site.name}, home`} className="shrink-0">
        <Image src={logo} alt="" sizes="110px" loading="eager" className="h-14 w-auto md:h-16" />
      </Link>

      <nav aria-label="Main" className="hidden items-center gap-[clamp(24px,4vw,56px)] md:flex">
        {navLinks.map((link) => {
          const active = link.key === current;
          return (
            <Link key={link.key} href={link.href} aria-current={active && link.key === "home" ? "page" : active ? "true" : undefined}
              className={`inline-flex min-h-11 items-center gap-2 font-display text-sm tracking-[0.18em] uppercase hover:text-gold-bright ${active ? "font-semibold text-gold" : "font-medium text-cream"}`}>
              {active && <Suit name="spade" size={11} />}
              {link.label}
            </Link>
          );
        })}
      </nav>

      <a href={reserveHref} className="btn btn-gold hidden min-h-12 px-6 whitespace-nowrap md:inline-flex">Make a reservation</a>
      <PhoneMenu links={navLinks} current={current} reserveHref={reserveHref} />
    </header>
  );
}
