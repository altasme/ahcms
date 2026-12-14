import fs from "node:fs";
import { PROGRAMS, SEO } from "../src/content/site";

const routes = ["/", "/about", "/programs", ...PROGRAMS.filter((p) => p.published).map((p) => `/programs/${p.slug}`), "/gallery", "/contact", "/privacy-policy"];
const preview = process.env.VITE_FORMS_MODE === "preview";
const base = SEO.siteUrl;
fs.writeFileSync("dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${base}${r === "/" ? "" : r}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("dist/robots.txt", preview ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
if (preview) fs.appendFileSync("dist/_headers", "\n/*\n  X-Robots-Tag: noindex\n");

// Sanity checks
const contact = fs.readFileSync("dist/contact.html", "utf8");
if (!preview && /Inquiry received|has been received/i.test(contact)) { console.error("success wording found on handoff contact page"); process.exit(1); }
if (!fs.existsSync("dist/404.html")) { console.error("dist/404.html missing"); process.exit(1); }
if (fs.existsSync("dist/programs/nrp.html") && !PROGRAMS.find((p) => p.id === "nrp")?.published) { console.error("NRP page generated while unpublished"); process.exit(1); }
console.log("postbuild ok");
