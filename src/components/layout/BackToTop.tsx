import { useEffect, useState } from "react";
import { NAV } from "../../content/site";
import { Icon } from "../ui/Icon";

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 2);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (!show) return null;
  return (
    <button type="button" aria-label={NAV.backToTop} onClick={() => window.scrollTo({ top: 0 })}
      className="fixed bottom-20 right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full bg-navy text-white shadow-card md:bottom-6">
      <Icon name="up" size={22} />
    </button>
  );
}
