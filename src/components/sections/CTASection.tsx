import { HOME } from "../../content/site";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { EcgTrace } from "../motion/EcgTrace";

export function CTASection({ title = HOME.cta.title, text = HOME.cta.text }: { title?: string; text?: string }) {
  return (
    <section className="on-mat rubber relative overflow-hidden" aria-labelledby="cta-h">
      <div className="tape-rule" aria-hidden="true" />
      <EcgTrace className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-60" />
      <div className="wrap relative pb-32 pt-20 lg:py-28">
        <h2 id="cta-h" className="display max-w-5xl !text-[clamp(2.75rem,1.5rem+5.5vw,6.5rem)] !leading-[0.92]">{title}</h2>
        <div data-reveal="up" className="mt-10 grid items-end gap-8 lg:grid-cols-12">
          <p className="lead lg:col-span-6">{text}</p>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end">
            <Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button>
            <Button to={CTA.contactTeam.route} variant="secondary-navy">{CTA.contactTeam.label}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
