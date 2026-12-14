import { FORM } from "../content/site";
import { inquiryLabel } from "./options";
import type { InquiryInput } from "./schema";

export function formatInquiry(d: InquiryInput): { subject: string; bodyText: string } {
  const subject = `Training inquiry: ${inquiryLabel(d.inquiryType)} | ${d.fullName}`;
  const L = FORM.labels;
  const lines: string[] = [`${L.inquiryType}: ${inquiryLabel(d.inquiryType)}`, `${L.fullName}: ${d.fullName}`, `${L.email}: ${d.email}`, `${L.phone}: ${d.phone}`];
  if (d.organization) lines.push(`${L.organization}: ${d.organization}`);
  if (d.participants !== undefined && d.participants !== "") lines.push(`${L.participants}: ${d.participants}`);
  if (d.preferredDate) lines.push(`${L.preferredDate}: ${d.preferredDate}`);
  lines.push(`${L.message}: ${d.message}`);
  lines.push("", `${FORM.sourceLine} (${d.meta.sourcePath})`);
  return { subject, bodyText: lines.join("\n") };
}
