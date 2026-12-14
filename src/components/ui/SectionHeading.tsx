import type { ReactNode } from "react";
export function SectionHeading({ title, text, center, id, as: H = "h2" }: { title: ReactNode; text?: string; center?: boolean; id?: string; as?: "h1" | "h2" }) {
  return (
    <div data-reveal="up" className={center ? "mx-auto max-w-4xl text-center" : "max-w-4xl"}>
      <H id={id}>{title}</H>
      {text && <p className="lead mt-5 max-w-2xl">{text}</p>}
    </div>
  );
}
