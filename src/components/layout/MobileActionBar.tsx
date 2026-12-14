import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CONTACT, NAV } from "../../content/site";
import { CTA } from "../../lib/cta";
import { telHref } from "../../lib/contactLinks";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";

export function MobileActionBar() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  const hidden = pathname === "/contact" || pathname === "/privacy-policy";
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.6 && !document.body.dataset.menuOpen);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (hidden || !show) return null;
  const n = CONTACT.messengerUrl ? 3 : 2;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-2 md:hidden" role="region" aria-label="Quick contact">
      <div className={`grid gap-2 ${n === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        <Button href={telHref()} variant="secondary" className="!px-2 !text-[14px]"><Icon name="phone" size={18} />{NAV.callShort}</Button>
        {CONTACT.messengerUrl && <Button href={CONTACT.messengerUrl} variant="secondary" external className="!px-2 !text-[14px]"><Icon name="message" size={18} />{NAV.messageShort}</Button>}
        <Button to={CTA.inquire.route} dataTrack="inquiry_cta" className="!px-2 !text-[14px]">{NAV.inquireShort}</Button>
      </div>
    </div>
  );
}
