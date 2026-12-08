"use client";

import { useLayoutEffect, useRef } from "react";
import handGrip from "@/assets/deal/hand-grip.webp";
import handRelease from "@/assets/deal/hand-release.webp";
import handThumb from "@/assets/deal/hand-thumb.webp";
import { Suit } from "./icons";

/** Gripping the card, then letting go. Both pictures share one frame, so they line up exactly. */
const handFrames = [handGrip, handRelease];
/**
 * Where the held card's bottom-right corner sits in the hand picture: tucked behind the
 * thumbnail, with the index finger behind the card, so the card rises up and to the left.
 */
const GRIP = { x: 345 / 584, y: 200 / 1128 };
/** The held card's width, as a share of the hand picture's width. */
const CARD_IN_HAND = 335 / 584;
/** The held card is this share of its full size. */
const HELD_SCALE = 0.5;
/** The held card leans a little, like the reference photo. */
const HELD_TILT = 4;

/** Scrolling for one card, as a share of the screen height, when it has a row to itself. */
const DEAL_LENGTH = 0.6;
/** A row starts being dealt when its top is this far down the screen… */
const ROW_START = 0.95;
/** …and all its cards are dealt, one hand at a time, within this much scrolling. */
const ROW_LENGTH = 0.9;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** 0 to 1 across part of the deal, from `start` to `end`. */
const stage = (p: number, start: number, end: number) => clamp((p - start) / (end - start));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t ** 3;
/** Starts slowly like something let go, with a small bounce as it lands. */
const fallAndSettle = (t: number) =>
  t < 0.75 ? (t / 0.75) ** 2 : 1 + 0.08 * ((t - 0.75) / 0.25) * (1 - (t - 0.75) / 0.25);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

type Deal = {
  card: HTMLElement;
  /** Its place in its row, and how many cards the row has */
  column: number;
  columns: number;
  /** The hand behind the card, the face-down card, and the thumb in front of it */
  hand?: HTMLElement;
  back?: HTMLElement;
  thumb?: HTMLElement;
};

/**
 * Deals the room cards as you scroll. A hand rises pinching each card face down between thumb
 * and index finger, holds it up and lets go; the card drops into place, the hand sinks away and
 * the card turns over. Cards in a row are dealt one hand at a time. It follows the scroll: stop
 * and it stops, scroll back up and it takes the card back. Once a card has turned over it stays.
 * Cards already on screen when the page loads are left alone, and so is everything for visitors
 * who ask their device for less motion.
 */
export function DealCards({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const backTemplate = useRef<HTMLDivElement>(null);
  const handTemplate = useRef<HTMLDivElement>(null);
  const thumbTemplate = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rootEl = root.current, layerEl = layer.current;
    const backEl = backTemplate.current, handEl = handTemplate.current, thumbEl = thumbTemplate.current;
    if (!rootEl || !layerEl || !backEl || !handEl || !thumbEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = [...rootEl.querySelectorAll<HTMLElement>(".play-card")];
    let deals: Deal[] = cards
      .filter((card) => card.getBoundingClientRect().top > window.innerHeight * 0.9)
      .map((card) => ({ card, column: 0, columns: 1 }));
    if (deals.length === 0) return;
    for (const { card } of deals) card.dataset.deal = "waiting";

    // Where each card sits in its row, so a row is dealt left to right, one card at a time.
    const findColumns = () => {
      for (const deal of deals) {
        const row = ([...(deal.card.parentElement?.children ?? [])] as HTMLElement[])
          .filter((other) => other.offsetTop === deal.card.offsetTop);
        deal.columns = row.length;
        deal.column = row.filter((other) => other.offsetLeft < deal.card.offsetLeft).length;
      }
    };
    findColumns();

    const clear = (deal: Deal) => {
      deal.hand?.remove();
      deal.back?.remove();
      deal.thumb?.remove();
      deal.hand = deal.back = deal.thumb = undefined;
      deal.card.style.removeProperty("opacity");
      deal.card.style.removeProperty("scale");
    };

    const finish = (deal: Deal) => {
      clear(deal);
      delete deal.card.dataset.deal;
      deals = deals.filter((other) => other !== deal);
    };

    const copy = (template: HTMLElement) => {
      const element = template.cloneNode(true) as HTMLElement;
      element.hidden = false;
      return element;
    };

    const draw = (deal: Deal, p: number) => {
      const { card } = deal;
      if (!deal.hand || !deal.back || !deal.thumb) {
        deal.hand = copy(handEl);
        deal.back = copy(backEl);
        deal.thumb = copy(thumbEl);
        // Hand, then card, then thumb: the card passes in front of the fingers and behind the thumb.
        layerEl.append(deal.hand, deal.back, deal.thumb);
      }
      const { hand, back, thumb } = deal;

      const box = rootEl.getBoundingClientRect();
      const rect = card.getBoundingClientRect();
      const w = card.offsetWidth, h = card.offsetHeight;
      const cx = rect.left + rect.width / 2 - box.left;
      const cy = rect.top + rect.height / 2 - box.top;
      const transform = getComputedStyle(card).transform;
      const matrix = new DOMMatrixReadOnly(transform === "none" ? undefined : transform);
      const angle = (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
      const screenTop = -box.top;
      const screenBottom = window.innerHeight - box.top;

      // 1. Rise: the hand comes up from below the screen and holds the card up.
      const rise = easeOut(stage(p, 0, 0.5));
      // 2. Let go: the fingers open.
      const open = p >= 0.53;
      // 3. Fall: the card drops out of the hand and settles into its place at full size.
      const fall = fallAndSettle(stage(p, 0.53, 0.74));
      const fallen = Math.min(1, fall);
      // 4. Sink: the hand drops back out of sight.
      const sink = easeIn(stage(p, 0.6, 0.86));
      // 5. Turn over: the back narrows to nothing, then the room card widens into place.
      const turnBack = stage(p, 0.84, 0.92);
      const turnFront = easeOut(stage(p, 0.92, 1));

      // The held card's middle: first below the screen, then held up in the top third of the
      // screen (or above its place, if that is higher), so the whole fist is in view.
      const heldW = w * HELD_SCALE, heldH = h * HELD_SCALE;
      const hoverX = cx - w * 0.08;
      const hoverY = Math.min(cy - h * 0.32, screenTop + window.innerHeight * 0.3);
      const startY = screenBottom + heldH * 0.6 + 40;
      const heldX = mix(hoverX + w * 0.25, hoverX, rise);
      const heldY = mix(startY, hoverY, rise);
      const heldTilt = mix(HELD_TILT + 10, HELD_TILT, rise);

      // From held to laid: move to the middle of its place, grow to full size, straighten.
      const cardX = mix(heldX, cx, fall);
      const cardY = mix(heldY, cy, fall);
      const cardScale = mix(HELD_SCALE, 1, fallen);
      const cardTilt = mix(heldTilt + angle, angle, fallen) - 5 * Math.sin(fallen * Math.PI);

      Object.assign(back.style, {
        left: `${cx - w / 2}px`, top: `${cy - h / 2}px`, width: `${w}px`, height: `${h}px`,
        transform: `translate(${cardX - cx}px, ${cardY - cy}px) rotate(${cardTilt}deg) scale(${cardScale})`,
        scale: `${1 - turnBack} 1`,
        visibility: turnBack >= 1 ? "hidden" : "visible",
      });

      // The hand is sized so the held card fits its grip. The card's bottom-right corner, turned
      // with the card, is where the thumb pinches it; the hand turns about that same point.
      const handW = heldW / CARD_IN_HAND;
      const handH = (handW * handGrip.height) / handGrip.width;
      const turn = ((heldTilt + angle) * Math.PI) / 180;
      const gripX = heldX + (heldW / 2) * Math.cos(turn) - (heldH / 2) * Math.sin(turn);
      const gripY = heldY + (heldW / 2) * Math.sin(turn) + (heldH / 2) * Math.cos(turn);
      const handLeft = gripX - handW * GRIP.x;
      const handTop = gripY - handH * GRIP.y;
      const sinkBy = (screenBottom + 40 - handTop) * sink;
      const place = {
        left: `${handLeft}px`, top: `${handTop}px`, width: `${handW}px`, height: `${handH}px`,
        transformOrigin: `${GRIP.x * 100}% ${GRIP.y * 100}%`,
        transform: `translate(${w * 0.08 * sink}px, ${sinkBy}px) rotate(${heldTilt + angle - HELD_TILT + 6 * sink}deg)`,
      };
      Object.assign(hand.style, place, { opacity: `${1 - sink * 0.4}`, visibility: sink >= 1 ? "hidden" : "visible" });
      Object.assign(thumb.style, place, { visibility: open ? "hidden" : "visible" });
      const grip = hand.firstElementChild as HTMLElement, release = hand.lastElementChild as HTMLElement;
      grip.style.opacity = open ? "0" : "1";
      release.style.opacity = open ? "1" : "0";

      if (turnFront > 0) {
        card.style.opacity = "1";
        card.style.scale = `${turnFront} 1`;
      } else {
        card.style.removeProperty("opacity");
        card.style.removeProperty("scale");
      }
    };

    let frameRequest = 0;
    const update = () => {
      frameRequest = 0;
      const screen = window.innerHeight;
      // Each card gets its own stretch of scrolling. A row's stretch is shared out left to right,
      // and no card starts before the one before it has finished, so only one hand shows at a time.
      let previousEnd = -Infinity;
      for (const deal of [...deals]) {
        const top = deal.card.getBoundingClientRect().top + window.scrollY;
        const each = screen * Math.min(DEAL_LENGTH, ROW_LENGTH / deal.columns);
        const start = Math.max(top - screen * ROW_START + deal.column * each, previousEnd);
        previousEnd = start + each;
        const p = (window.scrollY - start) / each;
        if (p >= 1) finish(deal);
        else if (p <= 0) clear(deal);
        else draw(deal, p);
      }
      if (deals.length === 0) stop();
    };
    const schedule = () => { if (!frameRequest) frameRequest = requestAnimationFrame(update); };
    const onResize = () => { findColumns(); schedule(); };

    // Someone tabbing into a card that has not been dealt yet sees it straight away.
    const onFocus = (event: FocusEvent) => {
      const deal = deals.find(({ card }) => card.contains(event.target as Node));
      if (deal) finish(deal);
    };

    const stop = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      rootEl.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frameRequest);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    rootEl.addEventListener("focusin", onFocus);
    schedule();

    return () => {
      stop();
      for (const deal of [...deals]) finish(deal);
      layerEl.replaceChildren();
    };
  }, []);

  return (
    <div ref={root} className="relative">
      {children}
      <div ref={layer} aria-hidden="true" className="deal-layer" />
      <div ref={handTemplate} hidden aria-hidden="true" className="deal-hand">
        {handFrames.map((frame, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- small cut-outs, moved by script
          <img key={i} src={frame.src} alt="" fetchPriority="low" style={{ opacity: i === 0 ? 1 : 0 }} />
        ))}
      </div>
      <div ref={backTemplate} hidden aria-hidden="true" className="deal-back">
        <div className="deal-back-frame">
          <span className="deal-back-mark"><Suit name="spade" size={30} /></span>
        </div>
      </div>
      <div ref={thumbTemplate} hidden aria-hidden="true" className="deal-thumb">
        {/* eslint-disable-next-line @next/next/no-img-element -- the thumb alone, laid over the card */}
        <img src={handThumb.src} alt="" fetchPriority="low" />
      </div>
    </div>
  );
}
