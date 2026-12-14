import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scroll reveals: elements marked data-reveal start hidden only if they are below the fold,
// then ease in once as they enter. Without JS, or with reduced motion, everything stays visible.
export function useReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        (e.target as HTMLElement).classList.remove("rv-hide");
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.04 });
    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal-stagger]").forEach((g) => {
        g.querySelectorAll<HTMLElement>(":scope > [data-reveal]").forEach((el, i) => el.style.setProperty("--d", `${i * 110}ms`));
      });
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.classList.contains("rv-seen")) return;
        el.classList.add("rv-seen");
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.9 && r.bottom > 0) return;
        el.classList.add("rv-hide");
        io.observe(el);
      });
    };
    const t1 = window.setTimeout(scan, 60);
    const t2 = window.setTimeout(scan, 600); // lazy routes and late content
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); io.disconnect(); };
  }, [pathname]);
}
