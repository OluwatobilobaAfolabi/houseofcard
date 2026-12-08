import { Bodoni_Moda, Cinzel, Manrope, Playfair_Display } from "next/font/google";

const cinzel = Cinzel({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--font-cinzel", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: "italic", weight: "400", variable: "--font-bodoni", display: "swap" });

// Only for the naira sign, which the other fonts do not include.
const playfair = Playfair_Display({ subsets: ["latin-ext"], weight: ["600"], variable: "--font-playfair", display: "swap", preload: false });

export const fontVariables = `${cinzel.variable} ${manrope.variable} ${bodoni.variable} ${playfair.variable}`;
