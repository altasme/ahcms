import { FORMS_MODE } from "./config";
import { inquirySchema } from "./schema";
import type { InquiryInput } from "./schema";
import { handoff } from "./adapters/handoff";
import { preview } from "./adapters/preview";

export type SubmitResult =
  | { kind: "handoff"; mailto: string | null; messengerText: string; messengerUrl: string | null }
  | { kind: "preview" }
  | { kind: "success"; ref: string } // live only (Phase 2A)
  | { kind: "error"; reason: "validation" | "network" | "verification" | "server" | "disabled" };

export async function submitInquiry(data: InquiryInput): Promise<SubmitResult> {
  const parsed = inquirySchema.safeParse(data);
  if (!parsed.success) return { kind: "error", reason: "validation" };
  // A filled honeypot blocks the handoff silently.
  if (parsed.data.company_website) return { kind: "error", reason: "validation" };
  if (FORMS_MODE === "preview") return preview();
  // Phase 2A adds the "live" branch here.
  return handoff(parsed.data);
}
