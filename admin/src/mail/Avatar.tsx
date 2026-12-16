import type { Addr } from "./mailApi";
import { initials } from "./mailUtils";

// Mail from the AHMCS domain shows the AHMCS logo, everyone else shows their initials.
const OWN_DOMAINS = ["ahmcstrainingcenter.com", "ahmcstc.com"];
export const isOwnAddress = (email: string) => OWN_DOMAINS.includes(email.toLowerCase().split("@")[1] ?? "");

export function Avatar({ addr, size = 40 }: { addr: Addr; size?: 32 | 40 }) {
  const dim = size === 32 ? "h-8 w-8" : "h-10 w-10";
  if (isOwnAddress(addr.email)) {
    return (
      <span className={`grid ${dim} shrink-0 place-items-center rounded-full border border-ink/10 bg-white p-1`} title="AHMCS Training Center">
        <img src="/logo-360.webp" alt="" className="h-full w-full object-contain" />
      </span>
    );
  }
  return <span className={`flex ${dim} shrink-0 items-center justify-center rounded-full ${size === 32 ? "bg-mat/10 text-xs text-mat" : "bg-mat text-sm text-white"} font-bold`}>{initials(addr)}</span>;
}
