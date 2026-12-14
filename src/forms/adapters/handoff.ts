import { CONTACT } from "../../content/site";
import { buildMailto } from "../../lib/mailto";
import { formatInquiry } from "../format";
import type { InquiryInput } from "../schema";
import type { SubmitResult } from "../submit";

// Phase 1 live: no network.
export function handoff(data: InquiryInput): SubmitResult {
  const { subject, bodyText } = formatInquiry(data);
  return {
    kind: "handoff",
    mailto: CONTACT.emailConfirmed ? buildMailto(CONTACT.inquiryRecipients.join(","), subject, bodyText) : null,
    messengerText: `${subject}\n\n${bodyText}`,
    messengerUrl: CONTACT.messengerUrl,
  };
}
