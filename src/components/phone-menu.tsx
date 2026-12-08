"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon, Suit } from "./icons";

type MenuLink = { key: string; label: string; href: string };

export function PhoneMenu({ links, current, reserveHref }: { links: MenuLink[]; current?: string; reserveHref: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => { dialog.current?.showModal(); setOpen(true); };
  const hide = () => dialog.current?.close();

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    // Close the menu if a phone is turned sideways into the wide layout.
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => { if (wide.matches) dialog.current?.close(); };
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button type="button" onClick={show} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open}
        className="grid size-12 place-items-center rounded-[2px] border border-gold-line/50 bg-ink/50 text-gold">
        <Icon name="menu" size={22} />
      </button>

      <dialog ref={dialog} aria-label="Menu" onClose={() => setOpen(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-ink p-5 text-cream backdrop:bg-ink">
        <div className="flex min-h-full flex-col">
          <div className="flex justify-end">
            <button type="button" onClick={hide} aria-label="Close menu" className="grid size-12 place-items-center rounded-[2px] border border-gold-line/50 text-gold">
              <Icon name="close" size={22} />
            </button>
          </div>
          <nav aria-label="Phone menu" className="flex flex-1 flex-col items-center justify-center gap-3 py-8">
            <Suit name="spade" size={28} className="mb-4 text-gold-line" />
            {links.map((link) => (
              <Link key={link.key} href={link.href} onClick={hide}
                className={`flex min-h-14 items-center px-6 font-display text-2xl tracking-[0.14em] uppercase ${link.key === current ? "text-gold" : "text-cream"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
          <a href={reserveHref} onClick={hide} className="btn btn-gold w-full">Make a reservation</a>
        </div>
      </dialog>
    </div>
  );
}
