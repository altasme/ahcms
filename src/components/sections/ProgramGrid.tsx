import { getPrograms } from "../../content/getContent";
import type { Program } from "../../content/site";
import { ProgramCard } from "../programs/ProgramCard";

export function ProgramGrid({ programs = getPrograms(), large }: { programs?: Program[]; large?: boolean }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {programs.map((p) => <li key={p.id}><ProgramCard program={p} large={large} /></li>)}
    </ul>
  );
}
