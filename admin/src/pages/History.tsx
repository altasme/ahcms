import { useEffect, useState } from "react";
import { RotateCcw, Download } from "lucide-react";
import { api, ApiError, type AuditEntry, type HistoryEntry } from "../api";
import { Card, PageHeader, Spinner, useConfirm, useToast } from "../ui";
import { useStore } from "../store";
import { fmtDate } from "../Shell";

export function HistoryPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { restoreFrom, meta, dirty } = useStore();
  const [data, setData] = useState<{ history: HistoryEntry[]; audit: AuditEntry[] } | null>(null);
  const [busy, setBusy] = useState("");
  const load = () => api.history().then(setData).catch(() => setData({ history: [], audit: [] }));
  useEffect(() => { load(); }, []);

  const restore = async (h: HistoryEntry) => {
    if (!(await confirm({ title: "Restore this version?", text: <>The website goes back to how it was on <b>{fmtDate(h.at)}</b>.{dirty ? " Your unpublished edits on this screen will be replaced." : ""} The current version stays in history.</>, confirm: "Restore and publish" }))) return;
    setBusy(h.id);
    try { const r = await api.restore(h.id); restoreFrom(r.patch, r); toast.success("Version restored and live."); await load(); }
    catch (e) { toast.error(e instanceof ApiError ? e.message : "Could not restore."); }
    setBusy("");
  };
  const reset = async () => {
    if (!(await confirm({ title: "Reset to the original website?", text: "Every edit made in the admin is removed from the live site. The current version stays in history so you can restore it.", confirm: "Reset website", danger: true }))) return;
    try { const r = await api.publish(null, "Reset to original content"); restoreFrom(null, r); toast.success("Website reset to its original content."); await load(); }
    catch (e) { toast.error(e instanceof ApiError ? e.message : "Could not reset."); }
  };
  const download = () => {
    const blob = new Blob([JSON.stringify(meta?.patch ?? {}, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ahmcs-content-v${meta?.version ?? 0}.json`; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <>
      <PageHeader title="History" text="Every publish is saved. Restore any earlier version in one click."
        actions={meta?.patch ? <button className="btn btn-ghost btn-sm" onClick={download}><Download size={15} />Download live content (JSON)</button> : undefined} />
      {!data ? <Spinner /> : (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card title="Published versions" text="The last 30 are kept." className="lg:col-span-3" actions={meta?.version ? <button className="btn btn-danger btn-sm" onClick={reset}>Reset to original</button> : undefined}>
            {!data.history.length ? <p className="text-sm text-ink-soft">Nothing published from the admin yet.</p> : (
              <ol className="-my-3 divide-y divide-[#EDF0F4]">
                {data.history.map((h, i) => (
                  <li key={h.id} className="flex items-center gap-3 py-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EAF0F7] text-xs font-bold text-mat">v{h.version}</span>
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-mat">{h.note}</p><p className="text-xs text-ink-soft">{h.by} · {fmtDate(h.at)}</p></div>
                    {i === 0 ? <span className="chip bg-emerald-100 text-emerald-900">Live</span> : <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => restore(h)}>{busy === h.id ? <Spinner /> : <RotateCcw size={14} />}Restore</button>}
                  </li>
                ))}
              </ol>
            )}
          </Card>
          <Card title="Activity log" className="lg:col-span-2">
            <ol className="-my-3 divide-y divide-[#EDF0F4]">
              {data.audit.slice(0, 25).map((a, i) => (<li key={i} className="py-2.5 text-[13px]"><b className="text-mat">{a.action}</b>{a.detail && <span className="text-ink-soft"> · {a.detail}</span>}<p className="text-xs text-ink-soft">{a.by} · {fmtDate(a.at)}</p></li>))}
            </ol>
          </Card>
        </div>
      )}
    </>
  );
}
