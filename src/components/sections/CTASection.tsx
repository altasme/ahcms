import { HOME } from "../../content/site";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { EcgLine } from "../ui/Placeholder";

export function CTASection({ title = HOME.cta.title, text = HOME.cta.text }: { title?: string; text?: string }) {
  return (
    <section className="on-navy section relative overflow-hidden bg-navy text-white">
      <EcgLine className="pointer-events-none absolute inset-x-0 top-1/2 h-16 w-full -translate-y-1/2 opacity-[0.08]" stroke="#fff" />
      <div className="wrap relative text-center">
        <h2 className="mx-auto max-w-3xl !text-white">{title}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-white/90">{text}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button>
          <Button to={CTA.contactTeam.route} variant="secondary-navy">{CTA.contactTeam.label}</Button>
        </div>
      </div>
    </section>
  );
}
