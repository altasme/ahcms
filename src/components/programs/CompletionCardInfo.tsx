import type { Program } from "../../content/site";
import { PROGRAM_PAGE } from "../../content/site";

export function CompletionCardInfo({ program }: { program: Program }) {
  if (!program.facts.completionCard) return null;
  return (
    <section aria-labelledby="card-h" className="rounded border border-line bg-gray-light p-6">
      <h3 id="card-h">{PROGRAM_PAGE.cardTitle}</h3>
      <p className="mt-2">{program.facts.completionCard}</p>
      <p className="mt-2 text-muted">{PROGRAM_PAGE.cardNote}</p>
      {program.programOwner === "aha" && <p className="mt-2"><a href={PROGRAM_PAGE.verifyUrl} target="_blank" rel="noopener noreferrer">{PROGRAM_PAGE.verify}</a></p>}
    </section>
  );
}
