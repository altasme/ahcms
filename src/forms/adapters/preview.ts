import type { SubmitResult } from "../submit";

// Phase 1 preview: validates upstream, sends nothing.
export function preview(): SubmitResult {
  return { kind: "preview" };
}
