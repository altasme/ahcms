import { FORM } from "../content/site";

export const MAILTO_BUDGET = 1800;

export function buildMailto(to: string, subject: string, body: string): string {
  const make = (b: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(b)}`;
  let url = make(body);
  if (url.length <= MAILTO_BUDGET) return url;
  const suffix = `\n${FORM.mailtoContinued}`;
  let cut = body.length;
  while (cut > 0) {
    cut -= Math.max(20, Math.floor(cut * 0.05));
    url = make(body.slice(0, Math.max(cut, 0)).trimEnd() + suffix);
    if (url.length <= MAILTO_BUDGET) return url;
  }
  return make(suffix.trim());
}
