// Build guard (spec 7.2). Fails the build on missing fields, banned vocabulary, or dashes.
import fs from "node:fs";
import path from "node:path";
import * as S from "../src/content/site";

const DASH = new RegExp("[" + String.fromCharCode(0x2013) + String.fromCharCode(0x2014) + "]");
const errors: string[] = [];
const err = (m: string) => errors.push(m);

for (const p of S.PROGRAMS.filter((x) => x.published)) {
  if (!p.cardSummary) err(`program ${p.id}: missing cardSummary`);
  if (!p.overview.length) err(`program ${p.id}: missing overview`);
  if (!p.seo?.title || !p.seo?.description) err(`program ${p.id}: missing seo`);
}
for (const g of S.GALLERY) if (!g.altText.trim()) err(`gallery ${g.id}: missing alt text`);

const BANNED: [string, RegExp][] = [
  ["AHA Training Center", /AHA Training Center/i], ["Authorized Training Center", /authorized training center/i],
  ["accredited", /accredited/i], ["certified", /certified/i], ["certification guaranteed", /certification guaranteed/i],
  ["guarantee", /guarantee/i], ["CPD", /\bCPD\b/], ["partner", /\bpartner/i], ["official", /\bofficial\b/i],
  ["best", /\bbest\b/i], ["No. 1", /No\. ?1\b/], ["leading", /\bleading\b/i], ["world-class", /world-class/i],
  ["100%", /100%/], ["pass rate", /pass rate/i], ["same day", /same[- ]day/i], ["24/7", /24\/7/],
];
const SKIP_KEYS = new Set(["src", "verifyUrl", "builtByUrl", "siteUrl", "defaultOgImage", "id", "slug", "icon", "telephoneE164", "category", "takenOn", "email", "alternativeEmail"]);

function walk(v: unknown, key: string, where: string) {
  if (typeof v === "string") {
    if (SKIP_KEYS.has(key) || /^https?:\/\//.test(v)) return;
    for (const [name, re] of BANNED) if (re.test(v)) err(`banned term "${name}" in ${where}: ${v.slice(0, 80)}`);
    if (DASH.test(v)) err(`dash in ${where}`);
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, key, `${where}[${i}]`));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k, `${where}.${k}`);
}
for (const [name, val] of Object.entries(S)) if (typeof val !== "function") walk(val, name, name);

// Dash audit over source, scripts and docs written for this build.
function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    return e.isDirectory() ? files(f) : [f];
  });
}
for (const f of [...files("src"), ...files("admin/src"), ...files("worker"), ...files("scripts").filter((x) => /\.(ts|mjs|json|js)$/.test(x)), ...["HANDOVER.md"].filter(fs.existsSync)]) {
  const t = fs.readFileSync(f, "utf8");
  if (DASH.test(t)) err(`em or en dash in ${f}`);
}

// Phase boundaries. worker/ and admin/ are allowed since v1.7 (admin built at Altaventures direction); the inquiry endpoint stays out.
for (const forbidden of ["functions", "src/forms/adapters/live.ts"]) if (fs.existsSync(forbidden)) err(`Phase 2 path exists: ${forbidden}`);

if (errors.length) {
  console.error("check-content failed:\n" + errors.map((e) => " - " + e).join("\n"));
  process.exit(1);
}
console.log("check-content ok");
