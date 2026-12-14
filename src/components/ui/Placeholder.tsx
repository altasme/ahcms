import { Icon, type IconName } from "./Icon";

export function EcgLine({ className = "", stroke = "#C00000" }: { className?: string; stroke?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 40" preserveAspectRatio="none" className={className} fill="none">
      <path d="M0 22h120l12-16 14 32 12-24 8 8h234" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// PH-03, PH-04, PH-05 (registered in the spec, section 2.1)
export function Placeholder({ id, label, icon, className = "", dark }: { id: "PH-03" | "PH-04" | "PH-05"; label?: string; icon?: IconName; className?: string; dark?: boolean }) {
  return (
    <div data-placeholder={id} className={`relative flex items-center justify-center overflow-hidden ${dark ? "bg-navy" : "ph-ecg bg-blue-soft"} ${className}`} role="img" aria-label={label ? `${label} placeholder` : "Image placeholder"}>
      <EcgLine className="absolute inset-x-0 top-1/2 h-10 w-full -translate-y-1/2 opacity-40" stroke={dark ? "#fff" : "#C00000"} />
      {id === "PH-04" && label ? (
        <div className="relative flex flex-col items-center gap-2 text-navy">
          {icon && <Icon name={icon} size={36} className="text-blue-bright" />}
          <span className="text-5xl font-bold tracking-tight">{label}</span>
        </div>
      ) : null}
    </div>
  );
}
