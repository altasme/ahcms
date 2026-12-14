import { LEGAL } from "../../content/site";
export function AhaDisclaimer({ className = "" }: { className?: string }) {
  if (!LEGAL.ahaDisclaimer) return null;
  return <p className={className}>{LEGAL.ahaDisclaimer}</p>;
}
