// Builds public/og/default.png (1200x630): hero photo, navy fade, headline, logo badge.
// Usage: node scripts/gen-og.mjs
import sharp from "sharp";
const W = 1200, H = 630;
const photo = await sharp("public/images/p24-1600.webp").resize(W, H, { fit: "cover", position: "centre" }).toBuffer();
const logo = await sharp("public/logo.png").resize({ height: 150 }).toBuffer();
const lm = await sharp(logo).metadata();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#081A30" stop-opacity=".96"/><stop offset=".55" stop-color="#0E2744" stop-opacity=".82"/><stop offset="1" stop-color="#0E2744" stop-opacity=".25"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<rect x="64" y="64" width="${lm.width + 48}" height="${lm.height + 32}" fill="#fff"/>
<rect x="64" y="${H - 64}" width="96" height="6" fill="#C00000"/>
<text x="64" y="330" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="84" fill="#fff" letter-spacing="-1">Advancing skills.</text>
<text x="64" y="420" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="84" fill="#fff" letter-spacing="-1">Saving lives.</text>
<text x="64" y="486" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#B7C3D3">AHA life support training in Cavite</text>
</svg>`;
await sharp(photo).composite([{ input: Buffer.from(svg) }, { input: logo, left: 88, top: 80 }]).png({ compressionLevel: 9 }).toFile("public/og/default.png");
// apple touch icon
await sharp("public/logo.png").resize(150, 150, { fit: "contain", background: "#ffffff" }).extend({ top: 15, bottom: 15, left: 15, right: 15, background: "#ffffff" }).png().toFile("public/apple-touch-icon.png");
console.log("og ok");
