import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, ApiError, type Published } from "./api";
import { baselineDoc, type Doc } from "./baseline";
import { clone, diff, mergeInto } from "../../src/content/patch";
import { useToast } from "./ui";

export type Path = string | (string | number)[];
const toPath = (p: Path): (string | number)[] => (Array.isArray(p) ? p : p.split(".").map((k) => (/^\d+$/.test(k) ? Number(k) : k)));
export const getIn = (obj: any, p: Path): any => toPath(p).reduce((o, k) => (o == null ? undefined : o[k]), obj);
export function setIn(obj: any, path: (string | number)[], val: any): any {
  if (!path.length) return val;
  const [k, ...rest] = path;
  const copy = Array.isArray(obj) ? obj.slice() : { ...(obj ?? {}) };
  (copy as any)[k] = setIn(obj?.[k], rest, val);
  return copy;
}

export type Issue = { where: string; message: string; to: string };
const isUrl = (v: unknown) => typeof v === "string" && /^https?:\/\/\S+$/i.test(v.trim());
export function validateDoc(doc: Doc): Issue[] {
  const out: Issue[] = [];
  const c = doc.contact;
  if (!String(c.telephoneDisplay || "").trim()) out.push({ where: "Contact", message: "Main phone number is empty.", to: "/contact" });
  for (const [k, label] of [["email", "Main email"], ["alternativeEmail", "Alternative email"]] as const) {
    if (c[k] && !/^\S+@\S+\.\S+$/.test(c[k])) out.push({ where: "Contact", message: `${label} does not look like an email address.`, to: "/contact" });
  }
  (c.inquiryRecipients || []).forEach((e: string) => { if (!/^\S+@\S+\.\S+$/.test(e)) out.push({ where: "Contact", message: `Inquiry email "${e}" is not valid.`, to: "/contact" }); });
  if (!(c.inquiryRecipients || []).length) out.push({ where: "Contact", message: "Add at least one inquiry email so visitors can reach you.", to: "/contact" });
  for (const k of ["facebookUrl", "messengerUrl", "scheduleUrl", "mapUrl"]) if (c[k] && !isUrl(c[k])) out.push({ where: "Contact", message: `${k.replace("Url", "")} link must start with https://`, to: "/contact" });
  (c.branches || []).forEach((b: any, i: number) => {
    if (!String(b.name || "").trim()) out.push({ where: "Branches", message: `Branch ${i + 1} has no name.`, to: "/branches" });
    if (!isUrl(b.url)) out.push({ where: "Branches", message: `${b.name || `Branch ${i + 1}`}: link must start with https://`, to: "/branches" });
  });
  doc.programs.forEach((p: any) => {
    const to = `/programs/${p.slug || "new"}`;
    if (!String(p.title || "").trim()) out.push({ where: "Programs", message: "A program has no title.", to });
    if (!String(p.acronym || "").trim()) out.push({ where: `Program ${p.title || ""}`, message: "Short name is empty.", to });
    if (p.published) {
      if (!String(p.cardSummary || "").trim()) out.push({ where: `Program ${p.title}`, message: "Card summary is empty.", to });
      if (!(p.overview || []).some((o: string) => o.trim())) out.push({ where: `Program ${p.title}`, message: "Overview is empty.", to });
    }
  });
  if (!doc.heroSlides.length) out.push({ where: "Website", message: "The slideshow needs at least one photo.", to: "/website" });
  doc.heroSlides.forEach((s: any, i: number) => { if (!String(s.image?.alt || "").trim()) out.push({ where: "Website", message: `Slideshow photo ${i + 1} needs a description.`, to: "/website" }); });
  doc.gallery.forEach((g: any, i: number) => { if (!String(g.altText || "").trim()) out.push({ where: "Website", message: `Gallery photo ${i + 1} needs a description.`, to: "/website" }); });
  return out;
}

/** A brand-new program starts with a temporary id. On publish its id follows its web address, so form links and emails read well. */
function settleIds(doc: Doc, base: Doc): { doc: Doc; aliases: Record<string, string> } {
  const aliases: Record<string, string> = {};
  const taken = new Set<string>(doc.programs.map((p: any) => p.id));
  const programs = doc.programs.map((p: any) => {
    const isNew = !base.programs.some((b: any) => b.id === p.id);
    if (!isNew || !p.slug || p.slug === p.id || taken.has(p.slug)) return p;
    taken.delete(p.id); taken.add(p.slug);
    aliases[p.id] = p.slug;
    return { ...p, id: p.slug, inquiryType: p.slug };
  });
  return { doc: Object.keys(aliases).length ? { ...doc, programs } : doc, aliases };
}

type Ctx = {
  doc: Doc; live: Doc; base: Doc; dirty: boolean; ready: boolean; publishing: boolean; meta: Published | null;
  get: (p: Path) => any; set: (p: Path, v: any) => void; replace: (fn: (d: Doc) => Doc) => void;
  publish: (note?: string) => Promise<boolean>; discard: () => void; undo: (() => Promise<void>) | null; issues: Issue[];
  restoreFrom: (patch: Record<string, any> | null, meta: Published) => void; aliases: Record<string, string>;
};
const StoreCtx = createContext<Ctx>(null as never);
export const useStore = () => useContext(StoreCtx);
export const useField = <T = any,>(path: Path): [T, (v: T) => void] => {
  const { doc, set } = useStore();
  const key = Array.isArray(path) ? path.join("\u0000") : path;
  return [getIn(doc, path) as T, useCallback((v: T) => set(path, v), [set, key])]; // eslint-disable-line react-hooks/exhaustive-deps
};

function fromPatch(base: Doc, patch: Record<string, any> | null): Doc {
  const d = clone(base);
  if (patch) mergeInto(d, clone(patch));
  return d;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const base = useMemo(() => baselineDoc(), []);
  const [doc, setDoc] = useState<Doc>(base);
  const [live, setLive] = useState<Doc>(base);
  const [meta, setMeta] = useState<Published | null>(null);
  const [ready, setReady] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const prevPatch = useRef<Record<string, any> | null | undefined>(undefined);
  const [canUndo, setCanUndo] = useState(false);
  const [aliases, setAliases] = useState<Record<string, string>>({});

  useEffect(() => {
    api.content().then((p) => { const d = fromPatch(base, p.patch); setDoc(d); setLive(d); setMeta(p); setReady(true); })
      .catch((e) => { toast.error(e instanceof ApiError ? e.message : "Could not load the website content."); setReady(true); });
  }, [base]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => diff(live, doc) !== undefined, [live, doc]);
  const issues = useMemo(() => (ready ? validateDoc(doc) : []), [doc, ready]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = useCallback((p: Path, v: any) => setDoc((d) => setIn(d, toPath(p), v)), []);
  const replace = useCallback((fn: (d: Doc) => Doc) => setDoc((d) => fn(d)), []);
  const discard = useCallback(() => setDoc(live), [live]);

  const publish = useCallback(async (note?: string) => {
    if (publishing) return false;
    setPublishing(true);
    try {
      const settled = settleIds(doc, base);
      const patch = diff(base, settled.doc) ?? null;
      const before = meta?.patch ?? null;
      const res = await api.publish(patch, note);
      prevPatch.current = before; setCanUndo(true);
      if (settled.doc !== doc) { setDoc(settled.doc); setAliases((a) => ({ ...a, ...settled.aliases })); }
      setLive(clone(settled.doc)); setMeta(res);
      return true;
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 401)) toast.error(e instanceof ApiError ? e.message : "Publishing failed. Your changes are still here, please try again.");
      return false;
    } finally { setPublishing(false); }
  }, [base, doc, meta, publishing, toast]);

  const undo = useCallback(async () => {
    if (prevPatch.current === undefined) return;
    try {
      const res = await api.publish(prevPatch.current, "Undid last publish");
      const d = fromPatch(base, prevPatch.current);
      setDoc(d); setLive(d); setMeta(res); prevPatch.current = undefined; setCanUndo(false);
      toast.success("Last publish undone.");
    } catch (e) { toast.error(e instanceof ApiError ? e.message : "Could not undo."); }
  }, [base, toast]);

  const restoreFrom = useCallback((patch: Record<string, any> | null, m: Published) => {
    const d = fromPatch(base, patch); setDoc(d); setLive(d); setMeta(m); setCanUndo(false);
  }, [base]);

  const value: Ctx = { doc, live, base, dirty, ready, publishing, meta, get: (p) => getIn(doc, p), set, replace, publish, discard, undo: canUndo ? undo : null, issues, restoreFrom, aliases };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
