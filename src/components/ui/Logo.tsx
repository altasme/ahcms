import { ORG } from "../../content/site";

// PH-01 when no logo file exists
export function Logo({ height = 56, className }: { height?: number; className?: string }) {
  if (!ORG.logo) {
    return <span data-placeholder="PH-01" className="text-xl font-bold text-navy">{ORG.name}</span>;
  }
  const w = Math.round((height * ORG.logo.width) / ORG.logo.height);
  return <img src="/logo-360.webp" width={w} height={height} alt={ORG.logo.alt} className={className} style={{ height, width: w }} />;
}
