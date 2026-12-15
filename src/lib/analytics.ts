// Events go to window.dataLayer. Never sends field values (spec section 11).
import { FORMS_MODE } from "../forms/config";

type Payload = { page?: string; inquiryType?: string; programId?: string; channel?: string };
declare global { interface Window { dataLayer?: unknown[] } }

export function track(event: string, payload: Payload = {}) {
  if (typeof window === "undefined" || FORMS_MODE === "preview") return;
  const safe: Payload = { page: payload.page ?? window.location.pathname };
  if (payload.inquiryType) safe.inquiryType = payload.inquiryType;
  if (payload.programId) safe.programId = payload.programId;
  if (payload.channel) safe.channel = payload.channel;
  (window.dataLayer ||= []).push({ event, ...safe });
}

// Delegated click tracking for tel, mailto, Messenger and inquiry CTAs.
export function installClickTracking() {
  if (typeof document === "undefined") return;
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement | null)?.closest?.("a");
    if (!a) return;
    const href = a.getAttribute("href") ?? "";
    if (href.startsWith("tel:")) track("call_click");
    else if (href.startsWith("mailto:")) track("email_click");
    else if (href.includes("m.me/") || href.startsWith("viber:") || href.includes("wa.me/")) track("messenger_click");
    else if (a.dataset.track === "schedule") track("schedule_click");
    else if (a.dataset.track === "inquiry_cta") track("inquiry_cta_click", { programId: a.dataset.program });
  });
}
