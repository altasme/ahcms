import { FEATURES, HOME } from "../../content/site";
import { MonitorPanel } from "../motion/MonitorPanel";
import { SectionHeading } from "../ui/SectionHeading";

// A skills sheet: ruled rows like a checklist taped beside the mat.
export function FeatureGrid() {
  return (
    <section className="section bg-white" aria-labelledby="why-h">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5"><div className="lg:sticky lg:top-28"><SectionHeading id="why-h" title={HOME.why.title} /><div data-reveal="draw" className="tape-rule mt-8 w-24" aria-hidden="true" /><div data-reveal="clip" className="mt-10 hidden lg:block"><MonitorPanel className="aspect-[5/4] w-full" /></div></div></div>
        <ol data-reveal-stagger className="ruled lg:col-span-7 border-y-2 border-mat">
          {FEATURES.map((f, i) => (
            <li key={f.title} data-reveal="left" className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 py-6 sm:grid-cols-[5rem_1fr]">
              <span aria-hidden="true" className="font-display text-5xl font-black leading-none text-tape sm:text-6xl">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="!text-[clamp(1.375rem,1.2rem+0.8vw,1.875rem)]">{f.title}</h3>
                <p className="mt-1.5 text-[17px] text-ink-soft">{f.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
