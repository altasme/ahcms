import { CONTACT, CONTACT_PAGE } from "../../content/site";
import { Icon } from "../ui/Icon";
import { EcgTrace } from "../motion/EcgTrace";

// The branch network: one white tab per branch on a navy mat, each opening that branch's Facebook page.
export function BranchesSection() {
  const branches = CONTACT.branches;
  if (branches.length === 0) return null;
  return (
    <section id="branches" className="on-mat rubber relative isolate overflow-hidden section" aria-labelledby="branches-h">
      <EcgTrace className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-40 w-full -translate-y-1/2 opacity-40" />
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <h2 id="branches-h" data-reveal="up" className="display !text-[clamp(2.75rem,1.5rem+5vw,5.5rem)] !leading-[0.95] !text-white lg:col-span-7">{CONTACT_PAGE.branchesTitle}</h2>
          <p data-reveal="up" className="text-lg text-on-mat lg:col-span-5">{CONTACT_PAGE.branchesText}</p>
        </div>
        <div data-reveal="draw" className="tape-rule mt-8 w-24" aria-hidden="true" />
        <ul data-reveal-stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {branches.map((b, i) => (
            <li key={b.name} data-reveal="up">
              <a href={b.url} target="_blank" rel="noopener noreferrer" className="lift group flex h-full min-h-[200px] flex-col justify-between border-t-4 border-tape bg-white p-6 text-mat no-underline shadow-mat">
                <span aria-hidden="true" className="font-display text-5xl font-black leading-none text-tape">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-display text-[clamp(2rem,1.6rem+1vw,2.5rem)] font-extrabold uppercase leading-[0.95]">{b.name}</span>
                  <span className="mt-2 block text-[14px] font-medium text-ink-soft">{CONTACT_PAGE.branchPrefix} {b.name}</span>
                  <span className="link-arrow mt-4 text-[15px] text-mat">{CONTACT_PAGE.branchLink}<span className="sr-only">: {b.name}</span><Icon name="arrow-up-right" size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
