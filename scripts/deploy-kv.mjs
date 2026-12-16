// Deploys dist/ and worker/index.js to Cloudflare through the REST API (static files in KV, one Worker script).
// Used because the Wrangler assets upload is not available from every build environment.
// Usage:  npm run build:production && node scripts/deploy-kv.mjs
// First deploy only: INIT_SECRETS=1 SESSION_SECRET=... ADMIN_USER=... ADMIN_BOOTSTRAP_PASSWORD=... node scripts/deploy-kv.mjs
// Later deploys keep the stored secrets. Credentials come from the environment's Cloudflare connection, never from this repo.
import fs from "node:fs";
import path from "node:path";

const ACC = "7ff766f9140a96dfb1c6fc2fa9d65d8a";
const NAME = "ahmcs-website";
const KV_ID = "e952b5c46c134a3caa36635c964974e8";
const API = `https://api.cloudflare.com/client/v4/accounts/${ACC}`;
const JSON_H = { "content-type": "application/json" };

async function call(method, url, body, headers = {}) {
  const res = await fetch(API + url, { method, body, headers });
  const text = await res.text();
  let j; try { j = JSON.parse(text); } catch { j = { raw: text.slice(0, 200) }; }
  if (!j.success) { console.error(method, url, res.status, JSON.stringify(j.errors || j)); process.exit(1); }
  return j.result;
}

const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : files.push(f); } })("dist");
const items = files
  .filter((f) => path.basename(f) !== "_headers" && !/static-loader-data-manifest/.test(f))
  .map((f) => ({ key: "/" + path.relative("dist", f).split(path.sep).join("/"), value: fs.readFileSync(f).toString("base64"), base64: true }));
let batch = [], size = 0;
const flush = async () => { if (!batch.length) return; await call("PUT", `/storage/kv/namespaces/${KV_ID}/bulk`, JSON.stringify(batch), JSON_H); console.log("wrote", batch.length); batch = []; size = 0; };
for (const it of items) { if (size + it.value.length > 20e6) await flush(); batch.push(it); size += it.value.length; }
await flush();

const bindings = [{ type: "kv_namespace", name: "SITE_KV", namespace_id: KV_ID }];
const meta = { main_module: "worker.js", compatibility_date: "2026-12-01", bindings };
if (process.env.INIT_SECRETS === "1") {
  for (const k of ["SESSION_SECRET", "ADMIN_USER", "ADMIN_BOOTSTRAP_PASSWORD"]) {
    if (!process.env[k]) { console.error("missing", k); process.exit(1); }
    bindings.push({ type: "secret_text", name: k, text: process.env[k] });
  }
} else meta.keep_bindings = ["secret_text"];
const fd = new FormData();
fd.append("metadata", new Blob([JSON.stringify(meta)], { type: "application/json" }));
fd.append("worker.js", new Blob([fs.readFileSync("worker/index.js")], { type: "application/javascript+module" }), "worker.js");
await call("PUT", `/workers/scripts/${NAME}`, fd);
console.log("kv refreshed, script published");
