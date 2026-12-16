import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { UploadCloud, Trash2, Check } from "lucide-react";
import { api, ApiError, type MediaItem } from "./api";
import { builtInPhotos } from "./baseline";
import { Modal, Spinner, Tabs, useToast, useConfirm } from "./ui";
import type { Photo } from "./fields";

const WIDTHS = [1600, 960, 480];
const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");

const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/webp", 0.82));

/** Resize in the browser to the three sizes the site serves, upload them, register the image. */
export async function uploadImage(file: File): Promise<{ photo: Photo; item: MediaItem }> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG or WebP).");
  if (file.size > 25e6) throw new Error("That image is over 25 MB. Please choose a smaller one.");
  const bmp = await createImageBitmap(file).catch(() => { throw new Error("That image could not be read."); });
  const srcW = bmp.width, srcH = bmp.height;
  if (srcW < 400) throw new Error("That image is too small. Use one at least 800 pixels wide.");
  const outW = Math.min(srcW, 1600);
  const outH = Math.round((srcH * outW) / srcW);
  const sizes = WIDTHS.filter((w) => w === 480 || w <= outW);
  const id = `u-${rand()}`;
  for (const w of sizes) {
    const h = Math.round((outH * w) / outW);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d")!; ctx.imageSmoothingQuality = "high"; ctx.drawImage(bmp, 0, 0, w, h);
    await api.putFile(`${id}-${w}.webp`, await toBlob(c));
  }
  bmp.close?.();
  const name = file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "Image";
  await api.commitMedia({ id, name, width: outW, height: outH, sizes });
  return {
    photo: { src: `/media/${id}`, width: outW, height: outH, alt: "", consentConfirmed: true },
    item: { id, name, width: outW, height: outH, sizes, at: new Date().toISOString(), by: "" },
  };
}

const thumbOf = (src: string) => `${src}-480.webp`;

// ---------- picker ----------
type PickerCtx = { pick: () => Promise<Photo | null> };
const PickerContext = createContext<PickerCtx>(null as never);
export const usePicker = () => useContext(PickerContext);

export function PickerProvider({ children }: { children: ReactNode }) {
  const [resolver, setResolver] = useState<((p: Photo | null) => void) | null>(null);
  const pick = useCallback(() => new Promise<Photo | null>((resolve) => setResolver(() => resolve)), []);
  const done = (p: Photo | null) => { resolver?.(p); setResolver(null); };
  return (
    <PickerContext.Provider value={{ pick }}>
      {children}
      <Modal open={!!resolver} onClose={() => done(null)} title="Choose an image" wide>
        {resolver && <Library onPick={done} />}
      </Modal>
    </PickerContext.Provider>
  );
}

function Library({ onPick }: { onPick?: (p: Photo) => void }) {
  const toast = useToast();
  const [tab, setTab] = useState<"uploads" | "site">("uploads");
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const load = () => api.media().then((r) => setItems(r.items)).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const upload = async (input: FileList | File[]) => {
    const files = Array.from(input); // copy now: the input is cleared right after this call
    setBusy(true);
    for (const f of files) {
      try {
        const { photo } = await uploadImage(f);
        await load();
        if (onPick && files.length === 1) { onPick(photo); setBusy(false); return; }
        toast.success(`Uploaded ${f.name}`);
      } catch (e) { toast.error(e instanceof ApiError ? e.message : (e as Error).message); }
    }
    setBusy(false);
  };
  const built = builtInPhotos();
  return (
    <div>
      <Tabs tabs={[{ id: "uploads", label: "Your uploads", count: items?.length }, { id: "site", label: "Photos already on the site", count: built.length }]} value={tab} onChange={setTab} />
      {tab === "uploads" && (
        <>
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) upload(e.dataTransfer.files); }}
            className={`mb-4 grid place-items-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${drag ? "border-tape bg-red-50" : "border-[#C4CDD8] bg-[#F7F9FB]"}`}>
            {busy ? <div className="flex items-center gap-2 text-sm font-semibold text-mat"><Spinner />Uploading and optimizing...</div> : (
              <>
                <UploadCloud className="mb-2 text-mat" />
                <p className="text-sm font-semibold text-mat">Drag photos here, or <button type="button" className="text-tape underline" onClick={() => input.current?.click()}>browse</button></p>
                <p className="help">JPG, PNG or WebP, at least 800 px wide. We resize them for fast loading.</p>
              </>
            )}
            <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} />
          </div>
          <Grid>
            {items?.map((m) => <Thumb key={m.id} src={thumbOf(`/media/${m.id}`)} label={m.name} sub={`${m.width} × ${m.height}`} onClick={onPick ? () => onPick({ src: `/media/${m.id}`, width: m.width, height: m.height, alt: "", consentConfirmed: true }) : undefined} />)}
          </Grid>
          {items && !items.length && <p className="py-6 text-center text-sm text-ink-soft">No uploads yet. Add your first photo above.</p>}
        </>
      )}
      {tab === "site" && (
        <Grid>
          {built.map((p) => <Thumb key={p.src} src={thumbOf(p.src)} label={p.src.replace("/images/", "")} sub={`${p.width} × ${p.height}`} onClick={onPick ? () => onPick({ ...p, alt: "" }) : undefined} />)}
        </Grid>
      )}
    </div>
  );
}
const Grid = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{children}</div>;
function Thumb({ src, label, sub, onClick }: { src: string; label: string; sub: string; onClick?: () => void }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick} className={`group overflow-hidden rounded-lg border border-[#D5DDE6] bg-white text-left ${onClick ? "hover:border-tape hover:shadow-md focus-visible:border-tape" : ""}`} {...(onClick ? { "aria-label": `Use ${label}` } : {})}>
      <div className="relative aspect-[4/3] bg-[#E9EEF3]">
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
        {onClick && <span className="absolute inset-0 grid place-items-center bg-mat/0 opacity-0 transition group-hover:bg-mat/50 group-hover:opacity-100"><span className="flex items-center gap-1 text-sm font-semibold text-white"><Check size={16} />Use this</span></span>}
      </div>
      <div className="px-2.5 py-1.5"><p className="truncate text-xs font-semibold text-mat">{label}</p><p className="text-[11px] text-ink-soft">{sub}</p></div>
    </Tag>
  );
}

// ---------- media page ----------
export function MediaLibrary() {
  const toast = useToast();
  const confirm = useConfirm();
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const load = () => api.media().then((r) => setItems(r.items)).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  const upload = async (input: FileList) => {
    const files = Array.from(input);
    setBusy(true);
    for (const f of files) {
      try { await uploadImage(f); toast.success(`Uploaded ${f.name}`); } catch (e) { toast.error(e instanceof ApiError ? e.message : (e as Error).message); }
    }
    await load(); setBusy(false);
  };
  const remove = async (m: MediaItem) => {
    if (!(await confirm({ title: "Delete this image?", text: `"${m.name}" will be removed from your library. This cannot be undone.`, confirm: "Delete image", danger: true }))) return;
    try { await api.deleteMedia(m.id); setItems((x) => x?.filter((i) => i.id !== m.id) ?? null); toast.success("Image deleted."); }
    catch (e) { toast.error(e instanceof ApiError ? e.message : "Could not delete."); }
  };
  const built = builtInPhotos();
  return (
    <div className="space-y-6">
      <div className="card card-pad flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-[17px] font-bold text-mat">Upload photos</h2><p className="text-[13px] text-ink-soft">Photos are resized automatically and served from the website itself. Use them anywhere an image can be changed.</p></div>
        <button className="btn btn-primary" disabled={busy} onClick={() => input.current?.click()}>{busy ? <><Spinner />Uploading...</> : <><UploadCloud size={16} />Upload photos</>}</button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ""; }} />
      </div>
      <div className="card card-pad">
        <h3 className="mb-3 text-[15px] font-bold text-mat">Your uploads {items && <span className="font-normal text-ink-soft">({items.length})</span>}</h3>
        {items === null ? <Spinner /> : !items.length ? <p className="text-sm text-ink-soft">Nothing uploaded yet.</p> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-lg border border-[#D5DDE6]">
                <img src={thumbOf(`/media/${m.id}`)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="flex items-center justify-between gap-1 px-2.5 py-1.5">
                  <div className="min-w-0"><p className="truncate text-xs font-semibold text-mat">{m.name}</p><p className="text-[11px] text-ink-soft">{m.width} × {m.height}</p></div>
                  <button aria-label={`Delete ${m.name}`} className="btn btn-quiet btn-sm !px-2 hover:!text-tape" onClick={() => remove(m)}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card card-pad">
        <h3 className="mb-1 text-[15px] font-bold text-mat">Photos already on the site <span className="font-normal text-ink-soft">({built.length})</span></h3>
        <p className="mb-3 text-[13px] text-ink-soft">These came with the original website. Pick them from any image field.</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
          {built.map((p) => <img key={p.src} src={thumbOf(p.src)} alt="" loading="lazy" title={p.src.replace("/images/", "")} className="aspect-[4/3] w-full rounded object-cover" />)}
        </div>
      </div>
    </div>
  );
}
