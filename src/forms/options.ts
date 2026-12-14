import { FORM, PROGRAMS } from "../content/site";
import type { InquiryTypeId } from "../content/site";

// Ids are stable. NRP appears only while published (star G3).
export const INQUIRY_TYPES: InquiryTypeId[] = [
  ...PROGRAMS.filter((p) => p.published).sort((a, b) => a.order - b.order).map((p) => p.inquiryType),
  "institutional",
  "general",
];
export const inquiryLabel = (id: InquiryTypeId) => FORM.typeLabels[id];
export const isInquiryType = (v: string | null | undefined): v is InquiryTypeId =>
  !!v && (INQUIRY_TYPES as string[]).includes(v);
