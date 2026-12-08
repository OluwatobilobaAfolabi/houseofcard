"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Makes every room card as tall as the tallest one, across apartments and studios.
 * Without JavaScript, cards in the same row still match.
 */
export function EqualCards({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const cards = [...(root.current?.querySelectorAll<HTMLElement>(".play-card") ?? [])];
    const fit = () => {
      for (const card of cards) card.style.minHeight = "";
      const tallest = Math.max(...cards.map((card) => card.offsetHeight));
      for (const card of cards) card.style.minHeight = `${tallest}px`;
    };
    fit();
    // Text wraps differently at other widths, and once the fonts arrive.
    let width = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== width) { width = window.innerWidth; fit(); } };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <div ref={root}>{children}</div>;
}
