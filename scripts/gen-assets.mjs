// Generates responsive WebP sizes from the supplied photos and the OG image.
// Usage: node scripts/gen-assets.mjs <photo-dir>
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
const PHOTOS = JSON.parse(fs.readFileSync("scripts/photos.json", "utf8"));
const out = "public/images";
fs.mkdirSync(out, { recursive: true });
const meta = {};
for (const p of PHOTOS) {
  const file = path.join(dir, p.file);
  const m = await sharp(file).metadata();
  meta[p.id] = { width: m.width, height: m.height };
  for (const w of [480, 960, 1600]) {
    if (w > m.width && w !== 480) continue;
    await sharp(file).rotate().resize({ width: Math.min(w, m.width) }).webp({ quality: 72 }).toFile(`${out}/${p.id}-${w}.webp`);
  }
}
fs.writeFileSync("scripts/photo-meta.json", JSON.stringify(meta, null, 2));

// OG image 1200x630: logo on white panel over navy, with tagline
fs.mkdirSync("public/og", { recursive: true });
const logo = await sharp("public/logo.png").resize({ height: 420 }).toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102A43"/><rect x="40" y="40" width="1120" height="550" rx="16" fill="#fff"/><text x="620" y="300" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="56" fill="#102A43">Advancing skills.</text><text x="620" y="370" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="56" fill="#C00000">Saving lives.</text><text x="620" y="430" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#5E6B7D">Life support training in Cavite</text></svg>`;
await sharp(Buffer.from(svg)).composite([{ input: logo, left: 150, top: 105 }]).png().toFile("public/og/default.png");
// favicon
await sharp("public/logo.png").resize(64, 64, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile("public/favicon.png");
console.log("done");
