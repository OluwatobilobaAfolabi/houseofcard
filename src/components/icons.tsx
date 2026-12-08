const paths = {
  lock: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2",
  tv: "M2 7h20v14H2z M17 2l-5 5-5-5",
  snow: "M12 2v20 M2 12h20 M4.9 4.9l14.2 14.2 M19.1 4.9L4.9 19.1",
  play: "M2 4h20v14H2z M10 8v6l5-3z M8 22h8",
  wifi: "M5 12.55a11 11 0 0 1 14.08 0 M1.42 9a16 16 0 0 1 21.16 0 M8.53 16.11a6 6 0 0 1 6.95 0 M12 20h.01",
  kitchen: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7",
  washer: "M4 2h16v20H4z M4 6h16 M8 4h.01 M12 18a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z",
  balcony: "M3 21h18 M4 13h16 M6 13v8 M10 13v8 M14 13v8 M18 13v8 M7 13V4h10v9",
  glass: "M8 22h8 M12 11v11 M5 3h14l-7 8z",
  ball: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  paddle: "M14 3a7 7 0 0 1 0 10l-3 3-6-6 3-3a7 7 0 0 1 6-4z M8 13l-5 5 3 3 5-5 M19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  sofa: "M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3 M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z M4 18v2 M20 18v2",
  leaf: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
  moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",
  park: "M4 3h16v18H4z M9 17V7h4a3 3 0 0 1 0 6H9",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  tour: "M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2 M15.194 13.707l3.814 1.86-1.86 3.814 M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4",
  close: "M18 6 6 18M6 6l12 12",
  menu: "M4 7h16M4 12h16M4 17h16",
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  reset: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5",
  drag: "M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18, stroke = 1.6 }: { name: IconName; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d={paths[name]} />
    </svg>
  );
}

const suits = {
  spade: "M12 2.5c-2.6 3.6-8 6.6-8 11a4.2 4.2 0 0 0 7.1 3l-1.1 4.5h4l-1.1-4.5a4.2 4.2 0 0 0 7.1-3c0-4.4-5.4-7.4-8-11Z",
  diamond: "M12 2l8 10-8 10-8-10z",
} as const;

export function Suit({ name, size = 16, className }: { name: keyof typeof suits; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={suits[name]} fill="currentColor" />
    </svg>
  );
}
