import { Link } from "react-router-dom";
import type { Program } from "../../content/site";
import { PROGRAM_PAGE } from "../../content/site";
import { CTA } from "../../lib/cta";

const KEYS = ["intendedParticipants", "prerequisites", "format", "duration", "assessment", "fee"] as const;

export function ProgramFacts({ program }: { program: Program }) {
  const rows = KEYS.filter((k) => program.facts[k]);
  return (
    <div>
      {rows.length > 0 && (
        <dl className="divide-y divide-line border-2 border-mat">
          {rows.map((k) => (
            <div key={k} className="grid gap-1 p-4 sm:grid-cols-[14rem_1fr]">
              <dt className="font-semibold text-navy">{PROGRAM_PAGE.factLabels[k]}</dt>
              <dd>{program.facts[k]}</dd>
            </div>
          ))}
        </dl>
      )}
      {rows.length < KEYS.length && (
        <p data-placeholder="PH-07" className={rows.length ? "mt-4" : ""}>
          {PROGRAM_PAGE.askLine} <Link to={CTA.program(program.id).route} className="inline-block py-2 font-semibold">{PROGRAM_PAGE.askLink}</Link>
        </p>
      )}
    </div>
  );
}
