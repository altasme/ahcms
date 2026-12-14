import { Link } from "react-router-dom";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "secondary-navy";
type Common = { variant?: Variant; className?: string; children: ReactNode; dataTrack?: string; dataProgram?: string };

const cls = (v: Variant, extra?: string) => `btn btn-${v} ${extra ?? ""}`.trim();

export function Button(props: Common & ({ to: string } | { href: string; external?: boolean } | { onClick?: () => void; type?: "button" | "submit"; disabled?: boolean })) {
  const { variant = "primary", className, children, dataTrack, dataProgram } = props;
  const data = { "data-track": dataTrack, "data-program": dataProgram };
  if ("to" in props) return <Link to={props.to} className={cls(variant, className)} {...data}>{children}</Link>;
  if ("href" in props) {
    return (
      <a href={props.href} className={cls(variant, className)} {...data} {...(props.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <button type={props.type ?? "button"} onClick={props.onClick} disabled={props.disabled} className={cls(variant, className)} {...data}>
      {children}
    </button>
  );
}
