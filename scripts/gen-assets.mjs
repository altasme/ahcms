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

// OG image is built by scripts/gen-og.mjs
// favicon
await sharp("public/logo.png").resize(64, 64, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile("public/favicon.png");
console.log("done");
