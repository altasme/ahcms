import { EcgTrace } from "./EcgTrace";

// Large outlined course letters with a trace running through them.
export function ProgramMark({ acronym, className = "" }: { acronym: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`on-mat rubber mat-corners shadow-mat relative isolate flex items-center justify-center overflow-hidden ${className}`}>
      <div className="absolute inset-0 -z-10 opacity-50 [background-image:linear-gradient(rgba(255,255,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:28px_28px]" />
      <p className="display select-none text-[clamp(7rem,4rem+12vw,15rem)] leading-none text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,.7)]">{acronym}</p>
      <EcgTrace className="absolute inset-x-0 top-1/2 h-[28%] w-full -translate-y-1/2" />
    </div>
  );
}
