import { Icon } from "../ui/Icon";

type Detail = { title: string; text: string };

// A skills sheet: numbered, ruled rows with a short write-up per area. Falls back to a plain check list.
export function LearningAreas({ items, details }: { items: string[]; details?: Detail[] }) {
  if (details && details.length > 0) {
    return (
      <ol data-reveal-stagger className="ruled grid border-y-2 border-mat md:grid-cols-2 md:gap-x-12">
        {details.map((d, i) => (
          <li key={d.title} data-reveal="up" className="grid grid-cols-[3.25rem_1fr] items-baseline gap-4 border-b border-line py-6 last:border-b-0 sm:grid-cols-[4.25rem_1fr] md:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
            <span aria-hidden="true" className="font-display text-4xl font-black leading-none text-tape sm:text-5xl">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="!text-[clamp(1.25rem,1.1rem+0.6vw,1.5rem)]">{d.title}</h3>
              <p className="mt-1.5 text-[16px] text-ink-soft">{d.text}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul data-reveal-stagger className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {items.map((a) => (
        <li key={a} className="flex items-start gap-3"><Icon name="check" size={22} className="mt-1 shrink-0 text-tape" /><span>{a}</span></li>
      ))}
    </ul>
  );
}
