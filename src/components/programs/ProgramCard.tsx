import { Link } from "react-router-dom";
import type { Program } from "../../content/site";
import { PROGRAMS_PAGE, PROGRAM_PAGE } from "../../content/site";
import { programImage } from "../../content/getContent";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";
import { Icon } from "../ui/Icon";

// A program is a training mat: rubber navy, painted letters, red tape corners.
export function ProgramCard({ program, large }: { program: Program; large?: boolean }) {
  const image = programImage(program);
  return (
    <article className="on-mat rubber mat-corners group relative flex h-full flex-col">
      <div className="aspect-[4/3] overflow-hidden">
        {image
          ? <Img image={image} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
          : <Placeholder id="PH-04" label={program.acronym} icon={program.icon} className="h-full w-full" />}
      </div>
      <div className="flex flex-1 flex-col px-7 pb-7 pt-5">
        <p aria-hidden="true" className="font-display text-[clamp(4.5rem,3rem+4vw,6rem)] font-black leading-[0.82] tracking-tight text-white">{program.acronym}</p>
        <h3 className="mt-3 !text-[1.375rem]">{program.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-on-mat">{program.cardSummary}</p>
        {large && program.facts.intendedParticipants && <p className="mt-3 text-[15px]"><strong>{PROGRAMS_PAGE.audienceLabel}:</strong> {program.facts.intendedParticipants}</p>}
        <Link to={`/programs/${program.slug}`} className="link-arrow mt-5 text-white after:absolute after:inset-0 after:content-['']">
          <span className="sr-only">{program.acronym}: </span>{large ? PROGRAMS_PAGE.view : `${PROGRAM_PAGE.explore} ${program.acronym}`}<Icon name="arrow" size={20} />
        </Link>
      </div>
    </article>
  );
}
