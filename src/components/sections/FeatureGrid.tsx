import { FEATURES, HOME } from "../../content/site";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";

export function FeatureGrid() {
  return (
    <section className="section bg-gray-light">
      <div className="wrap">
        <SectionHeading eyebrow={HOME.why.eyebrow} title={HOME.why.title} />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="card p-6">
              <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-soft text-blue-bright"><Icon name={f.icon} size={24} /></span>
              <h3 className="!text-xl">{f.title}</h3>
              <p className="mt-2 text-[15px] text-muted-strong">{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
