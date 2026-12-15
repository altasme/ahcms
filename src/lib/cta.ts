import { CONTACT, CTA_LABELS } from "../content/site";
import type { Program } from "../content/site";
import { telHref } from "./contactLinks";

export const CTA = {
  inquire: { label: CTA_LABELS.inquire, route: "/contact#inquiry" },
  programs: { label: CTA_LABELS.programs, route: "/programs" },
  institutional: { label: CTA_LABELS.institutional, route: "/contact?type=institutional#inquiry" },
  program: (id: Program["id"]) => ({ label: CTA_LABELS.program, route: `/contact?type=${id}#inquiry` }),
  contactTeam: { label: CTA_LABELS.contactTeam, route: "/contact" },
  contactGeneral: { label: CTA_LABELS.contactTeam, route: "/contact?type=general#inquiry" },
  learnMore: { label: CTA_LABELS.learnMore, route: "/about" },
  gallery: { label: CTA_LABELS.viewGallery, route: "/gallery" },
  call: { label: CTA_LABELS.call, href: () => telHref() },
  email: { label: CTA_LABELS.email, href: () => `mailto:${CONTACT.inquiryRecipients.join(",")}?subject=${encodeURIComponent("Training inquiry")}` },
  messenger: { label: CTA_LABELS.messenger, href: () => CONTACT.messengerUrl },
  viber: { label: CTA_LABELS.viber, href: () => CONTACT.viberUrl },
  whatsapp: { label: CTA_LABELS.whatsapp, href: () => CONTACT.whatsappUrl },
  schedules: { label: CTA_LABELS.schedules, href: () => CONTACT.scheduleUrl },
};
