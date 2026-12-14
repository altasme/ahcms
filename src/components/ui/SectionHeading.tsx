import type { ReactNode } from "react";
export function SectionHeading({ eyebrow, title, text, center, id, as: H = "h2" }: { eyebrow?: string; title: ReactNode; text?: string; center?: boolean; id?: string; as?: "h1" | "h2" }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <p className="eyebrow eyebrow-dot mb-3">{eyebrow}</p>}
      <H id={id}>{title}</H>
      {text && <p className="lead mt-4">{text}</p>}
    </div>
  );
}
