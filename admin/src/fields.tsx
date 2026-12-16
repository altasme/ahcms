import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, ImagePlus, Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { useStore, type Path, getIn } from "./store";
import { usePicker } from "./media";
import { imgDefault } from "../../src/lib/img";

const keyOf = (p: Path) => (Array.isArray(p) ? p.join(".") : p);
const sub = (p: Path, ...k: (string | number)[]): (string | number)[] => [...(Array.isArray(p) ? p : p.split(".").map((x) => (/^\d+$/.test(x) ? Number(x) : x))), ...k];

export function Field({ label, help, children, htmlFor }: { label?: string; help?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      {label && <label className="label" htmlFor={htmlFor}>{label}</label>}
      {children}
      {help && <p className="help">{help}</p>}
    </div>
  );
}

export function Text({ path, label, help, area, rows = 3, max, placeholder, nullable, type = "text", also, mono }: {
  path: Path; label: string; help?: ReactNode; area?: boolean; rows?: number; max?: number; placeholder?: string; nullable?: boolean; type?: string;
  also?: (v: string) => [Path, any][]; mono?: boolean;
}) {
  const { get, set } = useStore();
  const raw = get(path);
  const value = raw ?? "";
  const id = `f-${keyOf(path)}`;
  const change = (v: string) => { set(path, nullable && v === "" ? null : v); also?.(v).forEach(([p, val]) => set(p, val)); };
  const cls = `input ${mono ? "font-mono text-[13px]" : ""}`;
  return (
    <Field label={label} help={help} htmlFor={id}>
      {area
        ? <textarea id={id} className={`${cls} resize-y`} rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => change(e.target.value)} />
        : <input id={id} className={cls} type={type} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => change(e.target.value)} />}
      {max && value.length > max * 0.8 && <p className="help text-right">{value.length} / {max}</p>}
    </Field>
  );
}

export function Toggle({ path, label, help, on, onChange }: { path?: Path; label: string; help?: ReactNode; on?: boolean; onChange?: (v: boolean) => void }) {
  const { get, set } = useStore();
  const value = on ?? !!get(path!);
  const flip = () => (onChange ? onChange(!value) : set(path!, !value));
  return (
    <div className="flex items-start justify-between gap-4">
      <div><div className="text-sm font-semibold text-mat">{label}</div>{help && <p className="help mt-0">{help}</p>}</div>
      <button type="button" role="switch" aria-checked={value} aria-label={label} onClick={flip}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${value ? "bg-emerald-600" : "bg-[#B9C3CF]"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${value ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

export function Pick({ path, label, options, help }: { path: Path; label: string; options: { value: string; label: string }[]; help?: ReactNode }) {
  const { get, set } = useStore();
  const id = `f-${keyOf(path)}`;
  return (
    <Field label={label} help={help} htmlFor={id}>
      <select id={id} className="input" value={get(path) ?? ""} onChange={(e) => set(path, e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

const move = <T,>(arr: T[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= arr.length) return arr; const c = arr.slice(); [c[i], c[j]] = [c[j], c[i]]; return c; };

export function StringList({ path, label, help, area, rows = 2, addLabel = "Add item", min = 0, placeholder }: {
  path: Path; label: string; help?: ReactNode; area?: boolean; rows?: number; addLabel?: string; min?: number; placeholder?: string;
}) {
  const { get, set } = useStore();
  const list: string[] = get(path) ?? [];
  return (
    <Field label={label} help={help}>
      <div className="space-y-2">
        {list.map((v, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="mt-2 w-5 shrink-0 text-center text-xs font-bold text-ink-soft">{i + 1}</span>
            {area
              ? <textarea className="input resize-y" rows={rows} value={v} placeholder={placeholder} aria-label={`${label} ${i + 1}`} onChange={(e) => set(path, list.map((x, j) => (j === i ? e.target.value : x)))} />
              : <input className="input" value={v} placeholder={placeholder} aria-label={`${label} ${i + 1}`} onChange={(e) => set(path, list.map((x, j) => (j === i ? e.target.value : x)))} />}
            <div className="flex shrink-0 gap-0.5 pt-0.5">
              <button type="button" className="btn btn-quiet btn-sm !px-2" aria-label="Move up" disabled={i === 0} onClick={() => set(path, move(list, i, -1))}><ArrowUp size={15} /></button>
              <button type="button" className="btn btn-quiet btn-sm !px-2" aria-label="Move down" disabled={i === list.length - 1} onClick={() => set(path, move(list, i, 1))}><ArrowDown size={15} /></button>
              <button type="button" className="btn btn-quiet btn-sm !px-2 hover:!text-tape" aria-label="Remove" disabled={list.length <= min} onClick={() => set(path, list.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => set(path, [...list, ""])}><Plus size={15} />{addLabel}</button>
      </div>
    </Field>
  );
}

export function ObjList({ path, label, help, addLabel = "Add", make, summary, children, min = 0, startOpen = false, thumb, hideLabel, noAdd }: {
  path: Path; label?: string; help?: ReactNode; addLabel?: string; make: () => any; summary: (item: any, i: number) => string;
  children: (itemPath: (string | number)[], item: any, i: number) => ReactNode; min?: number; startOpen?: boolean; thumb?: (item: any) => string | null; hideLabel?: boolean; noAdd?: boolean;
}) {
  const { get, set } = useStore();
  const list: any[] = get(path) ?? [];
  const [open, setOpen] = useState<Record<number, boolean>>(() => (startOpen ? Object.fromEntries(list.map((_, i) => [i, true])) : {}));
  const toggle = (i: number) => setOpen((o) => ({ ...o, [i]: !o[i] }));
  return (
    <Field label={hideLabel ? undefined : label} help={help}>
      <div className="space-y-2.5">
        {list.map((item, i) => {
          const isOpen = !!open[i];
          const t = thumb?.(item);
          return (
            <div key={i} className="overflow-hidden rounded-xl border border-[#D5DDE6] bg-[#FAFBFC]">
              <div className="flex items-center gap-2 px-3 py-2">
                <button type="button" className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={isOpen} onClick={() => toggle(i)}>
                  {isOpen ? <ChevronDown size={16} className="shrink-0 text-ink-soft" /> : <ChevronRight size={16} className="shrink-0 text-ink-soft" />}
                  {t !== undefined && (t ? <img src={t} alt="" className="h-9 w-12 shrink-0 rounded object-cover" /> : <span className="grid h-9 w-12 shrink-0 place-items-center rounded bg-[#E6EBF1] text-ink-soft"><ImageIcon size={16} /></span>)}
                  <span className="truncate text-sm font-semibold text-mat">{summary(item, i) || <span className="text-ink-soft">Untitled</span>}</span>
                </button>
                <div className="flex shrink-0 gap-0.5">
                  <button type="button" className="btn btn-quiet btn-sm !px-2" aria-label="Move up" disabled={i === 0} onClick={() => set(path, move(list, i, -1))}><ArrowUp size={15} /></button>
                  <button type="button" className="btn btn-quiet btn-sm !px-2" aria-label="Move down" disabled={i === list.length - 1} onClick={() => set(path, move(list, i, 1))}><ArrowDown size={15} /></button>
                  <button type="button" className="btn btn-quiet btn-sm !px-2 hover:!text-tape" aria-label="Remove" disabled={list.length <= min} onClick={() => set(path, list.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
                </div>
              </div>
              {isOpen && <div className="space-y-4 border-t border-[#E3E8EE] bg-white p-4">{children(sub(path, i), item, i)}</div>}
            </div>
          );
        })}
        {!noAdd && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { set(path, [...list, make()]); setOpen((o) => ({ ...o, [list.length]: true })); }}><Plus size={15} />{addLabel}</button>}
      </div>
    </Field>
  );
}

export type Photo = { src: string; width: number; height: number; alt: string; consentConfirmed: boolean };
export function ImageField({ path, label, help, nullable, altLabel = "Photo description (for screen readers)", noAlt, aspect = "aspect-[4/3]", onPicked }: {
  path: Path; label: string; help?: ReactNode; nullable?: boolean; altLabel?: string; noAlt?: boolean; aspect?: string; onPicked?: (p: Photo) => void;
}) {
  const { get, set } = useStore();
  const { pick } = usePicker();
  const img: Photo | null = get(path) ?? null;
  const choose = async () => {
    const p = await pick();
    if (!p) return;
    const next = { ...p, alt: img?.alt || p.alt || "", consentConfirmed: true };
    set(path, next); onPicked?.(next);
  };
  return (
    <Field label={label} help={help}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={choose} className={`group relative w-full shrink-0 overflow-hidden rounded-xl border border-[#C4CDD8] bg-[#E9EEF3] sm:w-52 ${aspect}`} aria-label={img ? `Change ${label}` : `Choose ${label}`}>
          {img ? <img src={imgDefault(img)} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center text-ink-soft"><ImageIcon size={28} /></span>}
          <span className="absolute inset-0 grid place-items-center bg-mat/0 text-sm font-semibold text-white opacity-0 transition group-hover:bg-mat/55 group-hover:opacity-100 group-focus-visible:bg-mat/55 group-focus-visible:opacity-100"><span className="flex items-center gap-1.5"><ImagePlus size={16} />{img ? "Change" : "Choose"}</span></span>
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={choose}><ImagePlus size={15} />{img ? "Change image" : "Choose image"}</button>
            {img && nullable && <button type="button" className="btn btn-quiet btn-sm" onClick={() => set(path, null)}><Trash2 size={15} />Remove</button>}
          </div>
          {img && !noAlt && (
            <div>
              <label className="label" htmlFor={`alt-${keyOf(path)}`}>{altLabel}</label>
              <input id={`alt-${keyOf(path)}`} className="input" value={img.alt ?? ""} onChange={(e) => set(sub(path, "alt"), e.target.value)} placeholder="Describe what the photo shows" />
            </div>
          )}
          {img && <p className="help">{img.width} × {img.height} px</p>}
        </div>
      </div>
    </Field>
  );
}

export { getIn };
