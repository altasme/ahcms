import { HOME, ORG } from "../../content/site";
import { Logo } from "../ui/Logo";

export function TrustBar() {
  if (!ORG.ahaStatus.confirmed) return null; // no softened substitute (spec 9.2 S2)
  return (
    <section aria-label="Affiliation" className="border-y border-line bg-white">
      <ul className="wrap grid grid-cols-2 items-center gap-4 py-6 text-[15px] font-semibold text-navy lg:grid-cols-4">
        <li><Logo height={48} /></li>
        <li>{HOME.trustAha}</li>
        <li>{HOME.trustAligned}</li>
        <li>{HOME.trustAudience}</li>
      </ul>
    </section>
  );
}
