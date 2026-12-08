"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomSlug } from "@/content/room-facts";
import { faceNames, type FaceName } from "@/content/tours";
import { pickRoom } from "@/lib/pick-room";
import { Icon, type IconName } from "./icons";
import type { TourRoom } from "./tours";

// Each photo is a square wall of a cube, and the visitor stands in the middle.
// Walls are 2px wider than the cube so no gaps show at the corners.
const WALL = 1538;
const HALF = 768;
const turns: Record<FaceName, string> = {
  front: "", right: "rotateY(-90deg)", back: "rotateY(180deg)", left: "rotateY(90deg)",
  top: "rotateX(-90deg)", bottom: "rotateX(90deg)",
};

const START_PITCH = -6;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

type Props = { rooms: TourRoom[]; startSlug: RoomSlug; reserveHref: string; onClose: () => void };

export function TourViewer({ rooms, startSlug, reserveHref, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const view = useRef({ yaw: 0, pitch: START_PITCH, zoom: 600 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef(0);
  const touched = useRef(false);

  const [roomIndex, setRoomIndex] = useState(() => Math.max(0, rooms.findIndex((room) => room.slug === startSlug)));
  const [sceneIndex, setSceneIndex] = useState(0);
  const [hint, setHint] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState(false);

  const room = rooms[roomIndex]!;
  const scene = room.tour.scenes[sceneIndex]!;

  const draw = useCallback(() => {
    const { yaw, pitch, zoom } = view.current;
    if (!frame.current || !cube.current) return;
    frame.current.style.perspective = `${zoom}px`;
    cube.current.style.transform = `translateZ(${zoom}px) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
  }, []);

  const normalZoom = () => clamp(Math.round((frame.current?.clientWidth ?? 1200) * 0.5), 360, 900);
  const used = () => { touched.current = true; setHint(false); };
  const turn = (yaw: number, pitch: number) => {
    const v = view.current;
    v.yaw += yaw;
    v.pitch = clamp(v.pitch + pitch, -85, 85);
    used();
    draw();
  };
  const zoomBy = (factor: number) => {
    view.current.zoom = clamp(view.current.zoom * factor, 300, 1600);
    used();
    draw();
  };
  const reset = () => {
    view.current = { yaw: scene.yaw, pitch: START_PITCH, zoom: normalZoom() };
    used();
    draw();
  };
  const goTo = (nextRoom: number, nextScene: number) => {
    const index = (nextRoom + rooms.length) % rooms.length;
    view.current.yaw = rooms[index]!.tour.scenes[nextScene]!.yaw;
    view.current.pitch = START_PITCH;
    setRoomIndex(index);
    setSceneIndex(nextScene);
    setFailed(false);
    used();
    draw();
  };

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    frame.current?.focus();
    document.documentElement.style.overflow = "hidden";
    view.current = { yaw: rooms[roomIndex]!.tour.scenes[0]!.yaw, pitch: START_PITCH, zoom: normalZoom() };
    draw();

    // Turn slowly until the visitor takes over, unless they prefer no motion.
    let request = 0;
    const started = performance.now();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      if (touched.current || performance.now() - started > 60_000) return;
      view.current.yaw += 0.04;
      draw();
      request = requestAnimationFrame(tick);
    };
    if (!still) request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      document.documentElement.style.overflow = "";
    };
    // Runs once, when the viewer opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pinch.current = 0;
    setDragging(true);
    used();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const last = pointers.current.get(e.pointerId);
    if (!last) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [a, b] = [...pointers.current.values()];
    if (a && b) {
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.current) zoomBy(distance / pinch.current);
      pinch.current = distance;
      return;
    }
    const speed = 57.3 / view.current.zoom;
    turn(-(e.clientX - last.x) * speed, (e.clientY - last.y) * speed);
  };
  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    pinch.current = 0;
    if (pointers.current.size === 0) setDragging(false);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => turn(-6, 0), ArrowRight: () => turn(6, 0),
      ArrowUp: () => turn(0, 6), ArrowDown: () => turn(0, -6),
      "+": () => zoomBy(1.2), "=": () => zoomBy(1.2), "-": () => zoomBy(1 / 1.2),
    };
    const action = actions[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  };

  const reserve = () => {
    pickRoom(room.slug);
    dialog.current?.close();
    // Wait for the viewer to go before moving to the form.
    setTimeout(() => {
      document.querySelector(reserveHref)?.scrollIntoView();
      history.replaceState(null, "", reserveHref);
    }, 0);
  };

  return (
    <dialog ref={dialog} className="tour-dialog select-none" aria-label={`360° tour of ${room.name}`} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="relative size-full overflow-hidden">
        <div ref={frame} tabIndex={0} role="application" aria-label={`360 degree view of ${room.name}. Drag, or use the arrow keys, to look around. Use plus and minus to zoom.`}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
          onKeyDown={onKeyDown} onWheel={(e) => zoomBy(e.deltaY < 0 ? 1.06 : 1 / 1.06)}
          className={`absolute inset-0 touch-none overflow-hidden -outline-offset-4! ${dragging ? "cursor-grabbing" : "cursor-grab"}`}>
          <div ref={cube} className="absolute top-1/2 left-1/2 size-0 transform-3d">
            {faceNames.map((name) => (
              // The viewer needs the plain picture to build the cube.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={name} src={scene.faces[name]} alt="" draggable={false} onError={() => setFailed(true)}
                className="pointer-events-none absolute max-w-none"
                style={{ width: WALL, height: WALL, left: -WALL / 2, top: -WALL / 2, transform: `${turns[name]} translateZ(-${HALF}px)` }} />
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3 sm:inset-x-5 sm:top-5">
          <div className="tour-panel pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
            <div aria-live="polite">
              <h2 className="font-display text-lg font-semibold tracking-[0.04em] sm:text-[22px]">{room.name}</h2>
              <p className="text-[13px] text-cream/70">
                {room.line} · {scene.label}{rooms.length > 1 && ` · Unit ${roomIndex + 1} of ${rooms.length}`}
              </p>
              {room.tour.sample && <p className="mt-1.5 inline-block rounded bg-black/60 px-2 py-1 text-[11px] text-white">Sample tour, not this room</p>}
            </div>
            {rooms.length > 1 && (
              <div className="flex gap-1.5">
                <button type="button" aria-label="Previous room" onClick={() => goTo(roomIndex - 1, 0)} className="tour-btn border border-gold-line/40"><Icon name="left" stroke={1.8} /></button>
                <button type="button" aria-label="Next room" onClick={() => goTo(roomIndex + 1, 0)} className="tour-btn border border-gold-line/40"><Icon name="right" stroke={1.8} /></button>
              </div>
            )}
          </div>
          <button type="button" aria-label="Close tour" onClick={() => dialog.current?.close()} className="tour-panel tour-btn pointer-events-auto size-12! shrink-0"><Icon name="close" size={20} stroke={1.8} /></button>
        </div>

        {failed ? (
          <p role="alert" className="tour-panel absolute top-1/2 left-1/2 w-max max-w-[80%] -translate-1/2 px-5 py-3 text-sm">This tour did not load. Please close it and try again.</p>
        ) : hint && (
          <p aria-hidden="true" className="tour-panel pointer-events-none absolute top-1/2 left-1/2 flex w-max -translate-1/2 items-center gap-2.5 px-5 py-3 text-sm"><Icon name="drag" stroke={1.8} />Drag to look around</p>
        )}

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-5 sm:bottom-5">
          <div role="group" aria-label="Choose a view" className="tour-panel pointer-events-auto flex flex-wrap gap-1.5 p-1.5">
            {room.tour.scenes.map((item, i) => (
              <button key={item.label} type="button" aria-pressed={i === sceneIndex} onClick={() => goTo(roomIndex, i)}
                className={`min-h-11 rounded-[2px] px-4 text-[13px] font-medium tracking-[0.1em] uppercase ${i === sceneIndex ? "bg-gold-line text-on-gold" : "text-cream"}`}>{item.label}</button>
            ))}
          </div>
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Move the view" className="tour-panel flex gap-1 p-1.5">
              <Control icon="left" label="Look left" onClick={() => turn(-30, 0)} />
              <Control icon="right" label="Look right" onClick={() => turn(30, 0)} />
              <Control icon="minus" label="Zoom out" onClick={() => zoomBy(1 / 1.25)} />
              <Control icon="plus" label="Zoom in" onClick={() => zoomBy(1.25)} />
              <Control icon="reset" label="Reset view" onClick={reset} />
            </div>
            <button type="button" onClick={reserve} className="btn btn-gold min-h-14">Reserve {room.name}</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function Control({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return <button type="button" aria-label={label} onClick={onClick} className="tour-btn"><Icon name={icon} stroke={1.8} /></button>;
}
