// Makes the link preview picture and the phone home screen icon. Run: node scripts/make-preview-images.mjs
import { readFileSync } from "node:fs";
import sharp from "sharp";

const shade = Buffer.from(`<svg width="1200" height="630"><defs><linearGradient id="g"><stop offset="0" stop-color="#0a0908" stop-opacity=".94"/><stop offset=".55" stop-color="#0a0908" stop-opacity=".6"/><stop offset="1" stop-color="#0a0908" stop-opacity=".15"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><rect x="24" y="24" width="1152" height="582" fill="none" stroke="#d6ae52" stroke-opacity=".6" stroke-width="2"/></svg>`);
const logo = await sharp("src/assets/site/logo.png").resize({ width: 460 }).toBuffer({ resolveWithObject: true });
await sharp("src/assets/site/hero.jpg").resize(1200, 630, { fit: "cover", position: "top" })
  .composite([{ input: shade }, { input: logo.data, left: 96, top: Math.round((630 - logo.info.height) / 2) }])
  .jpeg({ quality: 82, mozjpeg: true }).toFile("src/app/opengraph-image.jpg");

const icon = readFileSync("src/app/icon.svg", "utf8").replace(' rx="6"', "");
await sharp(Buffer.from(icon), { density: 600 }).resize(180, 180).png().toFile("src/app/apple-icon.png");
