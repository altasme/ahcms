// Frozen field contract (spec 7.3). Imported unchanged by the Phase 2A endpoint.
import { z } from "zod";
import { FORM } from "../content/site";
import { INQUIRY_TYPES } from "./options";

const phoneClean = (v: string) => v.replace(/[\s\-()]/g, "");
const phoneOk = (v: string) => {
  const c = phoneClean(v);
  if (/^(09\d{9}|\+639\d{9})$/.test(c)) return true;
  return /^\+?\d{7,15}$/.test(c);
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const inquirySchema = z.object({
  // Checked against the live list so programs added in the admin are valid (spec revision, logged in HANDOVER).
  inquiryType: z.string({ message: FORM.errors.inquiryType }).refine((v) => (INQUIRY_TYPES as string[]).includes(v), FORM.errors.inquiryType),
  fullName: z.string().trim().min(2, FORM.errors.fullName).max(100, FORM.errors.fullName),
  email: z.string().trim().email(FORM.errors.email).max(254, FORM.errors.email),
  phone: z.string().trim().refine(phoneOk, FORM.errors.phone),
  message: z.string().trim().min(10, FORM.errors.message).max(2000, FORM.errors.message),
  organization: z.string().trim().max(150, FORM.errors.organization).optional().or(z.literal("")),
  preferredDate: z
    .string()
    .optional()
    .refine((v) => !v || v >= today(), FORM.errors.preferredDate),
  participants: z
    .union([z.string(), z.number()])
    .optional()
    .refine((v) => v === undefined || v === "" || (/^\d+$/.test(String(v)) && +v >= 1 && +v <= 500), FORM.errors.participants),
  consent: z.literal(true, { message: FORM.errors.consent }),
  company_website: z.string().max(200).optional(), // honeypot: accepted here, discarded by handlers
  meta: z.object({ formVersion: z.literal("1"), sourcePath: z.string(), startedAt: z.number() }),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
