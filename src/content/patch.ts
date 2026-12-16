// Content patch helpers shared by the public app (apply) and the admin (diff, merge).
// A patch only holds what differs from site.ts, so later edits to site.ts still flow through.
export type Patch = Record<string, unknown>;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Merge patch into target in place. Objects merge, arrays and primitives replace. */
export function mergeInto(target: any, patch: any): void {
  for (const k of Object.keys(patch)) {
    const pv = patch[k];
    const tv = target[k];
    if (isObj(pv) && isObj(tv)) mergeInto(tv, pv);
    else if (Array.isArray(pv) && Array.isArray(tv)) tv.splice(0, tv.length, ...pv);
    else target[k] = pv;
  }
}

/** Smallest patch that turns base into work, or undefined when they are equal. */
export function diff(base: any, work: any): any {
  if (isObj(base) && isObj(work)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(work)) {
      const d = diff(base[k], work[k]);
      if (d !== undefined) out[k] = d;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return JSON.stringify(base) === JSON.stringify(work) ? undefined : work;
}

export const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
