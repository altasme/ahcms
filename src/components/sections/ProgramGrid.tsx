import { getPrograms } from "../../content/getContent";
import type { Program } from "../../content/site";
import { ProgramCard } from "../programs/ProgramCard";

export function ProgramGrid({ programs = getPrograms(), large }: { programs?: Program[]; large?: boolean }) {
  // Column count follows the number of programs so the last row is never a lone orphan.
  const cols = programs.length >= 4 ? (large ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4") : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul data-reveal-stagger className={`grid gap-5 lg:gap-7 ${cols}`}>
      {programs.map((p) => <li key={p.id} data-reveal="up"><ProgramCard program={p} large={large} /></li>)}
    </ul>
  );
}
