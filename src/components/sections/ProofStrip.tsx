import { useEffect, useRef, useState } from "react";
import { PROOF } from "../../content/site";

const fmt = (n: number) => n.toLocaleString("en-US");

// Track record band. Final values are in the server-rendered HTML; the count-up is an enhancement only.
function Figure({ value, suffix, count }: { value: number; suffix: string; count: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !count || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let started = false;
    setShown(0);
    const io = new IntersectionObserver((entries) => {
      if (started || !entries.some((e) => e.isIntersecting)) return;
      started = true;
      io.disconnect();
      const t0 = performance.now();
      const run = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, count]);
  const final = count ? fmt(value) : String(value);
  return (
    <span ref={ref} aria-hidden="true" className="relative inline-block">
      <span className="invisible">{final}{suffix}</span>
      <span className="absolute inset-0">{count ? fmt(shown) : final}{suffix}</span>
    </span>
  );
}

export function ProofStrip() {
  return (
    <section className="on-mat rubber relative" aria-labelledby="proof-h">
      <h2 id="proof-h" className="sr-only">{PROOF.title}</h2>
      <div className="tape-rule" aria-hidden="true" />
      <div className="wrap">
        <ul data-reveal-stagger className="grid divide-y divide-white/25 md:grid-cols-3 md:divide-x md:divide-y-0">
          {PROOF.items.map((it) => (
            <li key={it.sr} data-reveal="up" className="px-0 py-9 md:px-8 md:py-14 md:first:pl-0 md:last:pr-0">
              <p className="sr-only">{it.sr}</p>
              <p aria-hidden="true" className="display text-[clamp(3.75rem,2.5rem+5vw,6.5rem)] !leading-[0.9] text-white"><Figure value={it.value} suffix={it.suffix} count={it.count} /></p>
              <p aria-hidden="true" className="mt-3 max-w-[18rem] text-lg font-semibold text-on-mat">{it.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
