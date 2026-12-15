// Builds public/og/default.png (1200x630) by rendering an HTML card in Chromium with the site fonts.
// Usage: node scripts/gen-og.mjs   (needs playwright and sharp; run when the hero photo, logo or proof figures change)
import { createRequire } from "node:module";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");   // dev tool, not a project dependency
const root = process.cwd();
const b64 = (f, mime) => `data:${mime};base64,${fs.readFileSync(path.join(root, f)).toString("base64")}`;
const display = b64("node_modules/@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2", "font/woff2");
const sans = b64("node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2", "font/woff2");
const photo = b64("public/images/p24-1600.webp", "image/webp");
const logo = b64("public/logo-360.webp", "image/webp");
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${display}) format("woff2");font-weight:100 900}
@font-face{font-family:S;src:url(${sans}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;position:relative;overflow:hidden;background:#0E2744;font-family:S,sans-serif;color:#fff}
.photo{position:absolute;inset:0;background:url(${photo}) 78% 40%/cover}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#081A30 0%,#0B213C 42%,rgba(14,39,68,.78) 62%,rgba(14,39,68,.12) 100%)}
.grid{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.5px);background-size:14px 14px;-webkit-mask-image:linear-gradient(90deg,#000 30%,transparent 70%)}
.tape{position:absolute;left:0;top:0;bottom:0;width:14px;background:#C00000}
.logo{position:absolute;left:64px;top:52px;background:#fff;padding:10px 14px;display:flex;align-items:center;gap:14px}
.logo img{height:62px;display:block}
.logo b{font-weight:800;font-size:22px;line-height:1.1;color:#0E2744;letter-spacing:-.01em}
h1{position:absolute;left:60px;top:158px;font-family:D,sans-serif;font-weight:800;font-size:122px;line-height:.9;text-transform:uppercase;letter-spacing:-.01em}
h1 span{display:block}
.sub{position:absolute;left:64px;top:410px;font-size:28px;font-weight:500;color:#C9D3E0;max-width:720px;line-height:1.35}
.facts{position:absolute;left:64px;right:0;bottom:0;height:84px;display:flex;align-items:center;gap:0;background:rgba(6,20,38,.92);border-top:2px solid rgba(255,255,255,.18)}
.facts div{padding:0 34px;display:flex;align-items:baseline;gap:12px;border-left:1px solid rgba(255,255,255,.22)}
.facts div:first-child{border-left:0;padding-left:0}
.facts strong{font-family:D,sans-serif;font-weight:800;font-size:46px;line-height:1}
.facts span{font-size:17px;color:#B7C3D3;font-weight:500}
.corner{position:absolute;right:36px;top:36px;width:46px;height:46px;border-top:6px solid #C00000;border-right:6px solid #C00000}
</style><div class="photo"></div><div class="fade"></div><div class="grid"></div><div class="tape"></div><div class="corner"></div>
<div class="logo"><img src="${logo}"><b>AHMCS<br>Training Center</b></div>
<h1><span>Advancing skills.</span><span>Saving lives.</span></h1>
<p class="sub">Hands-on AHA life support training in Cavite, for healthcare professionals and teams.</p>
<div class="facts"><div><strong>2011</strong><span>Established</span></div><div><strong>5,000+</strong><span>Students trained</span></div><div><strong>300+</strong><span>Trainings nationwide</span></div></div>`;
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await pg.setContent(html);
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(400);
const buf = await pg.screenshot({ type: "png" });
await br.close();
await sharp(buf).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile("public/og/default.png");
await sharp("public/logo.png").resize(150, 150, { fit: "contain", background: "#ffffff" }).extend({ top: 15, bottom: 15, left: 15, right: 15, background: "#ffffff" }).png().toFile("public/apple-touch-icon.png");
console.log("og ok", fs.statSync("public/og/default.png").size);
