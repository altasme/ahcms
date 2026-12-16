// Bundles worker/index.js (+ the webmail kit and generated mail routes) into .worker-build/worker.js.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
execFileSync("node", ["scripts/gen-mail-routes.mjs"], { stdio: "inherit" });
const r = await build({
  entryPoints: ["worker/index.js"], outfile: ".worker-build/worker.js", bundle: true, format: "esm", platform: "neutral",
  target: "es2022", conditions: ["workerd", "worker", "browser"], mainFields: ["module", "main"],
  external: ["cloudflare:sockets", "cloudflare:workers"], minify: true, legalComments: "none", metafile: true, logLevel: "warning",
});
const out = Object.values(r.metafile.outputs)[0];
console.log("worker bundle", Math.round(out.bytes / 1024), "KB");
