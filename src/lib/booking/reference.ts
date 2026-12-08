import { randomInt } from "node:crypto";

// No 0, O, 1, I or L, so a reference is easy to read over the phone.
const letters = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const newReference = () => "HC-" + Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("");
