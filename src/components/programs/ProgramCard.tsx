import { Link } from "react-router-dom";
import type { Program } from "../../content/site";
import { PROGRAMS_PAGE, PROGRAM_PAGE } from "../../content/site";
import { programImage } from "../../content/getContent";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";
import { Icon } from "../ui/Icon";

export function ProgramCard({ program, large }: { program: Program; large?: boolean }) {
  const image = programImage(program);
  return (
    <article className="card card-hover group relative flex h-full flex-col overflow-hidden">
      <div className="aspect-[4/3] overflow-hidden">
        {image
          ? <Img image={image} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]" />
          : <Placeholder id="PH-04" label={program.acronym} icon={program.icon} className="h-full w-full" />}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="mb-2 inline-block w-fit rounded bg-blue-soft px-2.5 py-1 text-[13px] font-bold tracking-wide text-navy">{program.acronym}</span>
        <h3 className="!text-xl">{program.title}</h3>
        <p className="mt-2 flex-1 text-[15px] text-muted-strong">{program.cardSummary}</p>
        {large && program.facts.intendedParticipants && <p className="mt-2 text-[15px]"><strong>{PROGRAMS_PAGE.audienceLabel}:</strong> {program.facts.intendedParticipants}</p>}
        <Link to={`/programs/${program.slug}`} className="link-arrow mt-4 after:absolute after:inset-0 after:content-['']">
          {large ? PROGRAMS_PAGE.view : `${PROGRAM_PAGE.explore} ${program.acronym}`}<Icon name="arrow" size={18} />
        </Link>
      </div>
    </article>
  );
}
