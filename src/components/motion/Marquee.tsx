import { HOME } from "../../content/site";

// A slow painted-lettering band. Decorative: the same words appear elsewhere as real content.
export function Marquee() {
  const items = HOME.marquee;
  const row = (
    <ul className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <li key={t} className="flex items-center">
          <span className={`display whitespace-nowrap px-8 text-[clamp(3.5rem,2rem+6vw,7rem)] ${i % 2 ? "text-mat" : "text-transparent [-webkit-text-stroke:2px_var(--mat)]"}`}>{t}</span>
          <span className="block h-3 w-3 bg-tape" />
        </li>
      ))}
    </ul>
  );
  return (
    <div aria-hidden="true" className="marquee overflow-hidden border-y-2 border-mat bg-white py-5">
      <div className="marquee-track flex w-max">{row}{row}</div>
    </div>
  );
}
