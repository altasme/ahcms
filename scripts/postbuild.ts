import fs from "node:fs";
import { HERO_SLIDES, PROGRAMS, SEO } from "../src/content/site";

const routes = ["/", "/about", "/programs", ...PROGRAMS.filter((p) => p.published).map((p) => `/programs/${p.slug}`), "/gallery", "/contact", "/privacy-policy"];
const preview = process.env.VITE_FORMS_MODE === "preview";
const base = SEO.siteUrl;
fs.writeFileSync("dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${base}${r === "/" ? "" : r}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("dist/robots.txt", preview ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
if (preview) fs.appendFileSync("dist/_headers", "\n/*\n  X-Robots-Tag: noindex\n");

// Head polish: charset first (Lighthouse wants it in the first 1024 bytes), font preloads on every page,
// and the first hero photo preloaded on the home page so the largest paint starts early.
function walkHtml(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "assets" || e.name === "images" || e.name === "admin" ? [] : walkHtml(`${dir}/${e.name}`)) : e.name.endsWith(".html") ? [`${dir}/${e.name}`] : []));
}
const fonts = fs.readdirSync("dist/assets").filter((f) => /^(big-shoulders-display|public-sans)-latin-wght-normal-.*\.woff2$/.test(f));
for (const f of walkHtml("dist")) {
  let h = fs.readFileSync(f, "utf8");
  h = h.replace(/<meta charset="UTF-8">\s*/i, "");
  const tags = ['<meta charset="UTF-8">', ...fonts.map((x) => `<link rel="preload" href="/assets/${x}" as="font" type="font/woff2" crossorigin>`)];
  if (f === "dist/index.html") {
    const ref = HERO_SLIDES[0].image;
    const set = [480, 960, 1600].filter((w) => w === 480 || w <= ref.width).map((w) => `${ref.src}-${w}.webp ${w}w`).join(", ");
    tags.push(`<link rel="preload" as="image" type="image/webp" imagesrcset="${set}" imagesizes="100vw" fetchpriority="high">`);
  }
  h = h.replace("<head>", "<head>" + tags.join(""));
  fs.writeFileSync(f, h);
}

// Sanity checks
const contact = fs.readFileSync("dist/contact.html", "utf8");
if (!preview && /Inquiry received|has been received/i.test(contact)) { console.error("success wording found on handoff contact page"); process.exit(1); }
if (!fs.existsSync("dist/404.html")) { console.error("dist/404.html missing"); process.exit(1); }
if (fs.existsSync("dist/programs/nrp.html") && !PROGRAMS.find((p) => p.id === "nrp")?.published) { console.error("NRP page generated while unpublished"); process.exit(1); }
console.log("postbuild ok");
