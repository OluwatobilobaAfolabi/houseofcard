import type { RoomFacts } from "@/content/room-facts";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const bedLine = (room: Pick<RoomFacts, "bedrooms" | "beds">) =>
  [room.bedrooms && plural(room.bedrooms, "bedroom"), plural(room.beds, "bed")].filter(Boolean).join(" · ");

export const guestLabel = (n: number) => plural(n, "guest");

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const countWord = (n: number) => words[n] ?? String(n);
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "New York", "New York and Arizona", "New York, Arizona and Texas" */
export const listNames = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
