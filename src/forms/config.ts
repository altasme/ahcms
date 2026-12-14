export type FormsMode = "handoff" | "preview" | "live";
export const FORMS_MODE: FormsMode = (import.meta.env.VITE_FORMS_MODE as FormsMode) ?? "handoff";
