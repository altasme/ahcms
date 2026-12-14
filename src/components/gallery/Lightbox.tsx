import { useEffect, useRef } from "react";
import type { GalleryItem } from "../../content/site";
import { GALLERY_PAGE } from "../../content/site";
import { Icon } from "../ui/Icon";
import { Img } from "../ui/Img";
import { track } from "../../lib/analytics";

export function Lightbox({ items, index, onIndex, onClose, returnFocus }: {
  items: GalleryItem[]; index: number; onIndex: (i: number) => void; onClose: () => void; returnFocus?: HTMLElement | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = items.length;
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => { track("gallery_open"); }, []);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.body.style.overflow = ""; returnFocus?.focus(); };
  }, [returnFocus]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "Tab") {
        const f = Array.from(ref.current?.querySelectorAll<HTMLElement>("button") ?? []);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const item = items[index];
  const neighbors = [items[(index + 1) % n], items[(index - 1 + n) % n]];
  const btn = "inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20";
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={GALLERY_PAGE.dialog} className="on-navy fixed inset-0 z-[60] flex flex-col bg-navy/95"
      onPointerDown={(e) => { touch.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = touch.current; touch.current = null; if (!s) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
        else if (dy > 50 && Math.abs(dy) > Math.abs(dx)) onClose();
      }}>
      <div className="flex justify-end p-3">
        <button ref={closeRef} type="button" className={btn} onClick={onClose} aria-label={GALLERY_PAGE.close}><Icon name="x" size={24} /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-16">
        {n > 1 && <button type="button" aria-label={GALLERY_PAGE.previous} onClick={() => go(-1)} className={`${btn} absolute left-2 z-10 sm:left-4`}><Icon name="left" size={24} /></button>}
        <Img key={item.id} image={item.image} alt={item.altText} sizes="100vw" eager fit="contain" className="max-h-full max-w-full" />
        {n > 1 && <button type="button" aria-label={GALLERY_PAGE.next} onClick={() => go(1)} className={`${btn} absolute right-2 z-10 sm:right-4`}><Icon name="right" size={24} /></button>}
      </div>
      <div className="p-4 text-center text-[15px] text-white">
        {item.caption && <p>{item.caption}</p>}
        <p className="text-on-navy-muted" aria-live="polite">{index + 1} {GALLERY_PAGE.of} {n}</p>
      </div>
      <div className="hidden">{neighbors.map((nb) => <link key={nb.id} rel="preload" as="image" href={`${nb.image.src}-960.webp`} />)}</div>
    </div>
  );
}
