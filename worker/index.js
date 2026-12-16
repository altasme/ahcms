// AHMCS website Worker: serves the prerendered site from KV, injects published content edits,
// and runs the admin API under /api/admin/*. Bundled with esbuild (npm run build:worker) because the webmail needs the kit.
// Bindings: SITE_KV (KV), DB (D1), MAIL_ATTACHMENTS (R2). Secrets: SESSION_SECRET, ADMIN_USER, ADMIN_BOOTSTRAP_PASSWORD, MAIL_CREDENTIALS_KEY.
import { handleMailApi, runMailCron } from "./mail/entry.ts";

const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "application/javascript; charset=utf-8", json: "application/json", png: "image/png", webp: "image/webp", xml: "application/xml", txt: "text/plain; charset=utf-8", svg: "image/svg+xml", ico: "image/x-icon", woff2: "font/woff2" };
const CANONICAL_HOST = "ahmcstrainingcenter.com";
const CANONICAL_REDIRECT_HOSTS = new Set(["www.ahmcstrainingcenter.com"]);
const SEC = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "DENY", "Permissions-Policy": "camera=(), microphone=(), geolocation=()" };
const enc = new TextEncoder();
const SESSION_HOURS = 12;
const HISTORY_MAX = 30;
const AUDIT_MAX = 120;
const MAX_PATCH_BYTES = 450000;
const MAX_IMAGE_BYTES = 4000000;
const PATCH_KEYS = ["org", "home", "about", "proof", "features", "media", "heroSlides", "gallery", "programs", "contact", "programsPage", "contactPage", "galleryPage", "seo"];

// ---------- small helpers ----------
const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...SEC, "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...extra } });
const kvJson = async (env, key, fallback) => {
  const v = await env.SITE_KV.get(key, { type: "text" });
  if (!v) return fallback;
  try { return JSON.parse(v); } catch { return fallback; }
};
const putJson = (env, key, value) => env.SITE_KV.put(key, JSON.stringify(value));
const toB64 = (bytes) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const fromB64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
const b64u = (bytes) => toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s) => fromB64(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
const safeEqual = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const rid = (n = 6) => b64u(crypto.getRandomValues(new Uint8Array(n))).replace(/[-_]/g, "x").toLowerCase();

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data))));
}
async function hashPassword(password, saltB64) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: fromB64(saltB64), iterations: 100000 }, key, 256);
  return toB64(new Uint8Array(bits));
}
const isOwner = (role) => role === "owner" || role === "developer";

async function makeUser(username, password, role) {
  const salt = toB64(crypto.getRandomValues(new Uint8Array(16)));
  return { username, role, salt, hash: await hashPassword(password, salt), createdAt: new Date().toISOString() };
}

// ---------- users and sessions ----------
async function loadUsers(env) {
  let users = await kvJson(env, "users", null);
  if (!users || !users.length) {
    if (!env.ADMIN_BOOTSTRAP_PASSWORD) return [];
    users = [await makeUser(env.ADMIN_USER || "admin", env.ADMIN_BOOTSTRAP_PASSWORD, "owner")];
    await putJson(env, "users", users);
  }
  // The developer account (Altaventures) is created from secrets, must change its password at first sign in,
  // and is invisible to client accounts. Developers can do everything an owner can, plus manage mailboxes.
  const devName = String(env.DEVELOPER_USER || "").trim().toLowerCase();
  if (devName && env.DEVELOPER_BOOTSTRAP_PASSWORD && !users.some((u) => u.username === devName)) {
    users = [...users, { ...(await makeUser(devName, env.DEVELOPER_BOOTSTRAP_PASSWORD, "developer")), mustChange: true }];
    await putJson(env, "users", users);
  }
  return users;
}
async function makeSession(env, user) {
  const payload = b64u(enc.encode(JSON.stringify({ u: user.username, r: user.role, exp: Date.now() + SESSION_HOURS * 3600e3 })));
  return `${payload}.${await hmac(env.SESSION_SECRET, payload)}`;
}
function cookieOf(req, name) {
  const m = (req.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}
async function getSession(req, env) {
  if (!env.SESSION_SECRET) return null;
  const raw = cookieOf(req, "ahmcs_sid");
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig || !safeEqual(sig, await hmac(env.SESSION_SECRET, payload))) return null;
  let data; try { data = JSON.parse(new TextDecoder().decode(fromB64u(payload))); } catch { return null; }
  if (!data.exp || data.exp < Date.now()) return null;
  const users = await loadUsers(env);
  const user = users.find((u) => u.username === data.u);
  return user ? { username: user.username, role: user.role, mustChange: !!user.mustChange } : null;
}
const sessionCookie = (value, maxAge) => `ahmcs_sid=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

async function audit(env, who, action, detail = "") {
  const log = await kvJson(env, "audit", []);
  log.unshift({ at: new Date().toISOString(), by: who, action, detail });
  await putJson(env, "audit", log.slice(0, AUDIT_MAX));
}

// ---------- content validation ----------
const DASHES = new RegExp("[" + String.fromCharCode(0x2013) + String.fromCharCode(0x2014) + "]", "g");
function cleanStrings(v, state) {
  if (typeof v === "string") {
    const s = v.replace(DASHES, "-");
    if (/^\s*(javascript|data|vbscript):/i.test(s)) state.bad = "unsafe link";
    if (s.length > 20000) state.bad = "text too long";
    return s;
  }
  if (Array.isArray(v)) { if (v.length > 400) state.bad = "list too long"; return v.map((x) => cleanStrings(x, state)); }
  if (v && typeof v === "object") { const o = {}; for (const k of Object.keys(v)) o[k] = cleanStrings(v[k], state); return o; }
  return v;
}
function checkImages(v, state) {
  if (Array.isArray(v)) return v.forEach((x) => checkImages(x, state));
  if (v && typeof v === "object") {
    if (typeof v.src === "string" && "width" in v && !/^\/(images|media)\/[A-Za-z0-9_.-]+$/.test(v.src) && v.src !== "/logo") state.bad = "image path not allowed";
    for (const k of Object.keys(v)) checkImages(v[k], state);
  }
}
function validatePatch(patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return { error: "Content must be an object." };
  for (const k of Object.keys(patch)) if (!PATCH_KEYS.includes(k)) return { error: `Unknown section: ${k}` };
  const state = {};
  const cleaned = cleanStrings(patch, state);
  checkImages(cleaned, state);
  if (state.bad) return { error: `Rejected: ${state.bad}.` };
  if (JSON.stringify(cleaned).length > MAX_PATCH_BYTES) return { error: "Content is too large." };
  if (Array.isArray(cleaned.programs)) {
    const slugs = new Set();
    for (const p of cleaned.programs) {
      if (!p || typeof p.slug !== "string" || !/^[a-z0-9-]{2,40}$/.test(p.slug)) return { error: "Each program needs a short web address (lowercase letters, numbers, hyphens)." };
      if (slugs.has(p.slug)) return { error: `Two programs share the web address "${p.slug}".` };
      slugs.add(p.slug);
    }
  }
  return { patch: cleaned };
}

// ---------- admin API ----------
async function handleApi(req, env, url, ctx) {
  const path = url.pathname;
  const method = req.method;
  const mutating = method !== "GET" && method !== "HEAD";
  if (mutating) {
    const origin = req.headers.get("Origin");
    if (!origin || new URL(origin).host !== url.host) return json({ error: "Blocked request origin." }, 403);
  }
  if (!env.SESSION_SECRET) return json({ error: "Admin is not configured." }, 503);

  if (path === "/api/admin/login" && method === "POST") {
    const ip = req.headers.get("CF-Connecting-IP") || "x";
    const rlKey = `rl:${ip}`;
    const tries = parseInt((await env.SITE_KV.get(rlKey)) || "0", 10);
    if (tries >= 8) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    const users = await loadUsers(env);
    const user = users.find((u) => u.username === String(body.username || "").trim().toLowerCase());
    const ok = user && safeEqual(await hashPassword(String(body.password || ""), user.salt), user.hash);
    if (!ok) {
      await env.SITE_KV.put(rlKey, String(tries + 1), { expirationTtl: 900 });
      return json({ error: "Incorrect username or password." }, 401);
    }
    await env.SITE_KV.delete(rlKey);
    await audit(env, user.username, "Signed in");
    return json({ ok: true, user: { username: user.username, role: user.role, mustChange: !!user.mustChange } }, 200, { "Set-Cookie": sessionCookie(await makeSession(env, user), SESSION_HOURS * 3600) });
  }

  const me = await getSession(req, env);
  if (path === "/api/admin/me") return json({ user: me });
  if (path === "/api/admin/logout" && method === "POST") return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0) });
  if (!me) return json({ error: "Please sign in." }, 401);
  // A temporary password must be replaced before anything else is allowed.
  if (me.mustChange && path !== "/api/admin/password") return json({ error: "Set a new password to continue.", mustChange: true }, 403);

  // webmail (all of /api/admin/mail/*), after sign in and the first-login password change
  if (path.startsWith("/api/admin/mail/")) return handleMailApi(req, env, url, { username: me.username, role: me.role }, (p) => ctx.waitUntil(p));

  // content
  if (path === "/api/admin/content" && method === "GET") {
    return json(await kvJson(env, "content:current", { patch: null, version: 0, updatedAt: null, updatedBy: null }));
  }
  if (path === "/api/admin/content" && method === "PUT") {
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    const patchIn = body.patch && Object.keys(body.patch).length ? body.patch : null;
    let patch = null;
    if (patchIn) { const v = validatePatch(patchIn); if (v.error) return json({ error: v.error }, 422); patch = v.patch; }
    const prev = await kvJson(env, "content:current", { version: 0 });
    return json(await publish(env, me, patch, prev.version, String(body.note || "").slice(0, 140) || "Published changes"));
  }
  if (path === "/api/admin/history" && method === "GET") {
    return json({ history: await kvJson(env, "content:hist", []), audit: await kvJson(env, "audit", []) });
  }
  if (path === "/api/admin/history/restore" && method === "POST") {
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    const entry = (await kvJson(env, "content:hist", [])).find((h) => h.id === body.id);
    if (!entry) return json({ error: "Version not found." }, 404);
    const stored = await kvJson(env, `content:h:${entry.id}`, null);
    const prev = await kvJson(env, "content:current", { version: 0 });
    const res = await publish(env, me, stored && Object.keys(stored).length ? stored : null, prev.version, `Restored version from ${entry.at.slice(0, 16).replace("T", " ")}`);
    return json(res);
  }

  // media
  if (path === "/api/admin/media" && method === "GET") return json({ items: await kvJson(env, "media:index", []) });
  if (path.startsWith("/api/admin/media/file/") && method === "PUT") {
    const name = decodeURIComponent(path.slice("/api/admin/media/file/".length));
    if (!/^u-[a-z0-9]{6,16}-(480|960|1600)\.webp$/.test(name)) return json({ error: "Bad file name." }, 400);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX_IMAGE_BYTES) return json({ error: "Image is too large." }, 413);
    const b = new Uint8Array(buf);
    const isWebp = b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
    if (!isWebp) return json({ error: "Only WebP images are accepted here." }, 415);
    await env.SITE_KV.put(`m:${name}`, buf);
    return json({ ok: true });
  }
  if (path === "/api/admin/media" && method === "POST") {
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    if (!/^u-[a-z0-9]{6,16}$/.test(body.id || "")) return json({ error: "Bad id." }, 400);
    const items = await kvJson(env, "media:index", []);
    items.unshift({ id: body.id, name: String(body.name || "Image").slice(0, 80), width: Math.round(body.width), height: Math.round(body.height), sizes: body.sizes, at: new Date().toISOString(), by: me.username });
    await putJson(env, "media:index", items.slice(0, 500));
    await audit(env, me.username, "Uploaded image", body.name || body.id);
    return json({ ok: true });
  }
  if (path.startsWith("/api/admin/media/") && method === "DELETE") {
    const id = decodeURIComponent(path.slice("/api/admin/media/".length));
    const items = await kvJson(env, "media:index", []);
    const it = items.find((i) => i.id === id);
    if (!it) return json({ error: "Not found." }, 404);
    const cur = JSON.stringify((await kvJson(env, "content:current", {})).patch || {});
    if (cur.includes(`/media/${id}`)) return json({ error: "This image is used on the live website. Replace it first." }, 409);
    for (const w of [480, 960, 1600]) await env.SITE_KV.delete(`m:${id}-${w}.webp`);
    await putJson(env, "media:index", items.filter((i) => i.id !== id));
    await audit(env, me.username, "Deleted image", it.name);
    return json({ ok: true });
  }

  // team and password
  if (path === "/api/admin/users" && method === "GET") {
    const users = await loadUsers(env);
    return json({ users: users.filter((u) => me.role === "developer" || u.role !== "developer").map((u) => ({ username: u.username, role: u.role, createdAt: u.createdAt, mustChange: !!u.mustChange })) });
  }
  if (path === "/api/admin/users" && method === "POST") {
    if (!isOwner(me.role)) return json({ error: "Only the owner can add team members." }, 403);
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    const username = String(body.username || "").trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(username)) return json({ error: "Username: 3 to 32 letters, numbers, dots, hyphens." }, 422);
    if (String(body.password || "").length < 10) return json({ error: "Password must be at least 10 characters." }, 422);
    const users = await loadUsers(env);
    if (users.some((u) => u.username === username)) return json({ error: "That username is taken." }, 409);
    const newRole = body.role === "developer" && me.role === "developer" ? "developer" : body.role === "owner" ? "owner" : "editor";
    users.push({ ...(await makeUser(username, body.password, newRole)), mustChange: true });
    await putJson(env, "users", users);
    await audit(env, me.username, "Added team member", username);
    return json({ ok: true });
  }
  if (path.startsWith("/api/admin/users/") && path.endsWith("/reset") && method === "POST") {
    if (!isOwner(me.role)) return json({ error: "Only the owner can reset passwords." }, 403);
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    if (String(body.password || "").length < 10) return json({ error: "Temporary password must be at least 10 characters." }, 422);
    const name = decodeURIComponent(path.slice("/api/admin/users/".length, -"/reset".length));
    const users = await loadUsers(env);
    const u = users.find((x) => x.username === name);
    if (!u || (u.role === "developer" && me.role !== "developer")) return json({ error: "No such user." }, 404);
    const fresh = await makeUser(u.username, body.password, u.role);
    await putJson(env, "users", users.map((x) => (x.username === name ? { ...fresh, createdAt: u.createdAt, mustChange: true } : x)));
    await audit(env, me.username, "Reset password", name);
    return json({ ok: true });
  }
  if (path.startsWith("/api/admin/users/") && method === "DELETE") {
    if (!isOwner(me.role)) return json({ error: "Only the owner can remove team members." }, 403);
    const name = decodeURIComponent(path.slice("/api/admin/users/".length));
    if (name === me.username) return json({ error: "You cannot remove yourself." }, 409);
    const users = await loadUsers(env);
    if (users.some((u) => u.username === name && u.role === "developer") && me.role !== "developer") return json({ error: "No such user." }, 404);
    await putJson(env, "users", users.filter((u) => u.username !== name));
    await audit(env, me.username, "Removed team member", name);
    return json({ ok: true });
  }
  if (path === "/api/admin/password" && method === "POST") {
    let body; try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
    if (String(body.next || "").length < 10) return json({ error: "New password must be at least 10 characters." }, 422);
    const users = await loadUsers(env);
    const u = users.find((x) => x.username === me.username);
    if (!safeEqual(await hashPassword(String(body.current || ""), u.salt), u.hash)) return json({ error: "Current password is incorrect." }, 403);
    if (String(body.next) === String(body.current)) return json({ error: "Choose a password different from the current one." }, 422);
    if (String(body.next).toLowerCase().includes(u.username)) return json({ error: "The password should not contain your username." }, 422);
    const fresh = await makeUser(u.username, body.next, u.role);
    await putJson(env, "users", users.map((x) => (x.username === u.username ? { ...fresh, createdAt: u.createdAt } : x)));
    await audit(env, me.username, me.mustChange ? "Set a new password at first sign in" : "Changed password");
    return json({ ok: true });
  }
  return json({ error: "Not found." }, 404);
}

async function publish(env, me, patch, prevVersion, note) {
  const now = new Date().toISOString();
  const version = (prevVersion || 0) + 1;
  const current = { patch, version, updatedAt: now, updatedBy: me.username };
  await putJson(env, "content:current", current);
  const id = `${Date.now().toString(36)}${rid(3)}`;
  await putJson(env, `content:h:${id}`, patch || {});
  const hist = await kvJson(env, "content:hist", []);
  hist.unshift({ id, at: now, by: me.username, note, version });
  const dropped = hist.splice(HISTORY_MAX);
  await putJson(env, "content:hist", hist);
  for (const d of dropped) await env.SITE_KV.delete(`content:h:${d.id}`);
  await audit(env, me.username, patch ? "Published" : "Reset to original content", note);
  return { ok: true, ...current };
}

// ---------- public site ----------
async function load(env, key) { return env.SITE_KV.get(key, { type: "arrayBuffer" }); }
function respond(body, key, status = 200, extra = {}) {
  const ext = key.split(".").pop();
  const h = new Headers(SEC);
  h.set("Content-Type", TYPES[ext] || "application/octet-stream");
  h.set("Cache-Control", /^\/(images|assets|admin\/assets)\//.test(key) ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate");
  for (const k of Object.keys(extra)) h.set(k, extra[k]);
  return new Response(body, { status, headers: h });
}
const LS = new RegExp(String.fromCharCode(0x2028), "g");
const PS = new RegExp(String.fromCharCode(0x2029), "g");
const safeJsonForHtml = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(LS, "\\u2028").replace(PS, "\\u2029");

async function publicPage(env, key, status, patch) {
  const buf = await load(env, key);
  if (!buf) return null;
  if (!patch || !key.endsWith(".html")) return respond(buf, key, status);
  let html = new TextDecoder().decode(buf);
  const inject = `<style id="ahmcs-hold">#root{visibility:hidden}</style><script>window.__AHMCS__=${safeJsonForHtml(patch)};setTimeout(function(){var h=document.getElementById("ahmcs-hold");if(h)h.remove()},4000)</script><noscript><style>#root{visibility:visible!important}</style></noscript>`;
  html = html.includes("</head>") ? html.replace("</head>", inject + "</head>") : inject + html;
  return respond(html, key, status);
}

async function handlePublic(req, env, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  const path = decodeURIComponent(url.pathname);
  if (path.length > 1 && path.endsWith("/")) { url.pathname = path.slice(0, -1); return Response.redirect(url.toString(), 308); }

  // uploaded images
  if (path.startsWith("/media/")) {
    const name = path.slice(7);
    if (!/^u-[a-z0-9]{6,16}-(480|960|1600)\.webp$/.test(name)) return new Response("Not found", { status: 404 });
    const buf = await env.SITE_KV.get(`m:${name}`, { type: "arrayBuffer" });
    return buf ? respond(buf, name, 200, { "Cache-Control": "public, max-age=31536000, immutable" }) : new Response("Not found", { status: 404 });
  }

  // admin shell
  if (path === "/admin" || path.startsWith("/admin/")) {
    if (path.startsWith("/admin/assets/")) {
      const f = await load(env, path);
      return f ? respond(f, path, 200, { "X-Robots-Tag": "noindex" }) : new Response("Not found", { status: 404 });
    }
    const shell = await load(env, "/admin/index.html");
    return shell ? respond(shell, "/admin/index.html", 200, { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" }) : new Response("Not found", { status: 404 });
  }

  const current = await env.SITE_KV.get("content:current", { type: "json", cacheTtl: 30 }).catch(() => null);
  const patch = current && current.patch ? current.patch : null;

  const candidates = path === "/" ? ["/index.html"] : [path, path + ".html", path + "/index.html"];
  for (const key of candidates) {
    if (key === "/404.html" && path !== "/404") continue;
    const res = await publicPage(env, key, 200, patch);
    if (res) return res;
  }
  // programs added in the admin have no prerendered file: serve a program shell, the app routes by slug
  const m = path.match(/^\/programs\/([a-z0-9-]+)$/);
  if (m && patch && Array.isArray(patch.programs) && patch.programs.some((p) => p.slug === m[1] && p.published)) {
    const res = await publicPage(env, "/programs/bls.html", 200, patch);
    if (res) return res;
  }
  const nf = await publicPage(env, "/404.html", 404, patch);
  return nf || new Response("Not found", { status: 404 });
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runMailCron(env));
  },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // One public address: the www form forwards to the main domain, path for path.
    // Share images are served directly on www as well, so link previews work from either address.
    if (CANONICAL_REDIRECT_HOSTS.has(url.hostname) && !url.pathname.startsWith("/og/")) return Response.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
    try {
      if (url.pathname.startsWith("/api/admin/")) return await handleApi(req, env, url, ctx);
      return await handlePublic(req, env, url);
    } catch (err) {
      console.error("worker error", err && err.message);
      return url.pathname.startsWith("/api/") ? json({ error: "Server error." }, 500) : new Response("Server error", { status: 500 });
    }
  },
};
