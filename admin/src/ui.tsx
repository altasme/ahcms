import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, X, AlertTriangle, Info, Loader2 } from "lucide-react";

type ToastItem = { id: number; kind: "success" | "error" | "info"; text: string; action?: { label: string; run: () => void } };
type ToastApi = { success: (t: string, action?: ToastItem["action"]) => void; error: (t: string) => void; info: (t: string) => void };
const ToastCtx = createContext<ToastApi>(null as never);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const n = useRef(0);
  const push = useCallback((kind: ToastItem["kind"], text: string, action?: ToastItem["action"]) => {
    const id = ++n.current;
    setItems((x) => [...x, { id, kind, text, action }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), kind === "error" ? 8000 : 6000);
  }, []);
  const api = useRef<ToastApi>({ success: (t, a) => push("success", t, a), error: (t) => push("error", t), info: (t) => push("info", t) }).current;
  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="toast-in pointer-events-auto flex items-start gap-3 rounded-xl border border-white/10 bg-mat px-4 py-3 text-sm text-white shadow-xl">
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${t.kind === "error" ? "bg-tape" : t.kind === "success" ? "bg-emerald-500" : "bg-sky-500"}`}>
              {t.kind === "error" ? <AlertTriangle size={12} /> : t.kind === "success" ? <Check size={12} /> : <Info size={12} />}
            </span>
            <div className="flex-1">{t.text}{t.action && <button className="ml-2 font-semibold underline" onClick={() => { t.action!.run(); setItems((x) => x.filter((i) => i.id !== t.id)); }}>{t.action.label}</button>}</div>
            <button aria-label="Dismiss" className="opacity-70 hover:opacity-100" onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))}><X size={14} /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-mat-deep/60 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`flex max-h-[90vh] w-full flex-col rounded-2xl bg-white shadow-2xl ${wide ? "max-w-4xl" : "max-w-lg"}`}>
        <div className="flex items-center justify-between border-b border-[#E3E8EE] px-5 py-4">
          <h2 className="text-lg font-bold text-mat">{title}</h2>
          <button aria-label="Close" className="btn btn-quiet btn-sm !px-2" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-[#E3E8EE] px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

type ConfirmOpts = { title: string; text?: ReactNode; confirm: string; danger?: boolean };
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(null as never);
export const useConfirm = () => useContext(ConfirmCtx);
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const ask = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), []);
  const close = (v: boolean) => { state?.resolve(v); setState(null); };
  return (
    <ConfirmCtx.Provider value={ask}>
      {children}
      <Modal open={!!state} onClose={() => close(false)} title={state?.title ?? ""}
        footer={<><button className="btn btn-ghost" onClick={() => close(false)}>Cancel</button><button className={`btn ${state?.danger ? "btn-danger" : "btn-primary"}`} onClick={() => close(true)}>{state?.confirm}</button></>}>
        <div className="text-[15px] text-ink-soft">{state?.text}</div>
      </Modal>
    </ConfirmCtx.Provider>
  );
}

export const Spinner = ({ className = "" }: { className?: string }) => <Loader2 className={`animate-spin ${className}`} size={18} />;

export function PageHeader({ title, text, actions }: { title: string; text?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="h-page">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-[15px] text-ink-soft">{text}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-[#DDE3EA] bg-white p-1">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${value === t.id ? "bg-mat text-white shadow" : "text-ink-soft hover:bg-[#F3F5F8] hover:text-mat"}`}>
          {t.label}{t.count !== undefined && <span className={`ml-1.5 rounded-full px-1.5 text-xs ${value === t.id ? "bg-white/20" : "bg-[#E6EBF1]"}`}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const Card = ({ title, text, children, actions, className = "" }: { title?: string; text?: string; children: ReactNode; actions?: ReactNode; className?: string }) => (
  <section className={`card ${className}`}>
    {(title || actions) && (
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E9EDF2] px-5 py-4 sm:px-6">
        <div><h2 className="text-[17px] font-bold tracking-normal text-mat">{title}</h2>{text && <p className="mt-0.5 text-[13px] text-ink-soft">{text}</p>}</div>
        {actions}
      </header>
    )}
    <div className="card-pad space-y-5">{children}</div>
  </section>
);
