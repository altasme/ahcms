import { HOME } from "../../content/site";
import { EcgTrace } from "./EcgTrace";

// A dark instrument panel: graticule, sweeping trace, and the 110 per minute pace.
export function MonitorPanel({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`on-mat rubber mat-corners shadow-mat relative isolate overflow-hidden ${className}`}>
      <div className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgba(255,255,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_40%,rgba(255,255,255,.08),transparent_60%)]" />
      <EcgTrace className="absolute inset-x-0 top-[34%] h-[34%] w-full" />
      <div className="absolute inset-x-6 bottom-5 flex items-end justify-between">
        <p className="display text-[clamp(3.5rem,2.5rem+3vw,5.5rem)] text-transparent [-webkit-text-stroke:1.5px_#fff]">110</p>
        <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.14em] text-on-mat">{HOME.pace.unit}</p>
      </div>
      <span className="beat-ring absolute right-6 top-6 h-4 w-4 rounded-full bg-tape" />
    </div>
  );
}
