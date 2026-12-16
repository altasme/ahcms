import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, ArrowLeft, ExternalLink } from "lucide-react";
import { Card, PageHeader, useConfirm, useToast } from "../ui";
import { Text, Toggle, Pick, StringList, ObjList, ImageField } from "../fields";
import { useStore } from "../store";
import { imgDefault } from "../../../src/lib/img";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export function ProgramsPage() {
  const { doc, set, base } = useStore();
  const nav = useNavigate();
  const list: any[] = [...doc.programs].sort((a, b) => a.order - b.order);
  const write = (arr: any[]) => set("programs", arr.map((p, i) => ({ ...p, order: i + 1 })));
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= list.length) return; const c = list.slice(); [c[i], c[j]] = [c[j], c[i]]; write(c); };
  const toggle = (id: string) => write(list.map((p) => (p.id === id ? { ...p, published: !p.published } : p)));
  const add = () => {
    const used = new Set(doc.programs.flatMap((p: any) => [p.slug, p.id]));
    let n = 1; let id = "new-course";
    while (used.has(id)) id = `new-course-${++n}`;
    const p = {
      id, slug: id, acronym: "NEW", title: "New course", officialCourseName: null, order: list.length + 1, published: false, programOwner: "aha",
      cardSummary: "", heroIntro: "", overview: [""], learningAreas: [], learningDetails: [],
      facts: { intendedParticipants: null, prerequisites: null, format: null, duration: null, assessment: null, completionCard: null, fee: null },
      image: null, icon: "heart-pulse", inquiryType: id, seo: { title: "", description: "" },
    };
    write([...list, p]);
    nav(`/programs/${id}`);
  };
  return (
    <>
      <PageHeader title="Training programs" text="Courses shown on the home page, the programs page and the inquiry form. A program that is hidden stays saved but is not shown."
        actions={<button className="btn btn-primary" onClick={add}><Plus size={16} />Add a program</button>} />
      <div className="space-y-3">
        {list.map((p, i) => (
          <div key={p.id} className="card flex flex-wrap items-center gap-4 p-3 sm:p-4">
            {p.image ? <img src={imgDefault(p.image)} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" /> : <span className="grid h-16 w-24 shrink-0 place-items-center rounded-lg bg-mat font-display text-2xl font-extrabold text-white">{p.acronym}</span>}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-base font-bold tracking-normal text-mat">{p.title || "Untitled"}</h2>
                <span className={`chip ${p.published ? "bg-emerald-100 text-emerald-900" : "bg-[#E6EBF1] text-ink-soft"}`}>{p.published ? "Live" : "Hidden"}</span>
                {!base.programs.some((b: any) => b.id === p.id) && <span className="chip bg-sky-100 text-sky-900">New</span>}</div>
              <p className="truncate text-[13px] text-ink-soft">{p.cardSummary || "No summary yet."}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button className="btn btn-quiet btn-sm !px-2" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
              <button className="btn btn-quiet btn-sm !px-2" aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
              <button className="btn btn-ghost btn-sm" onClick={() => toggle(p.id)}>{p.published ? <><EyeOff size={15} />Hide</> : <><Eye size={15} />Show</>}</button>
              <Link className="btn btn-navy btn-sm" to={`/programs/${p.id}`}><Pencil size={14} />Edit</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const ICONS = [{ value: "heart-pulse", label: "Heart with pulse" }, { value: "activity", label: "Activity line" }, { value: "baby", label: "Baby" }];
const FACTS: [string, string, string][] = [
  ["intendedParticipants", "Intended participants", "Who the course is for."],
  ["prerequisites", "Prerequisites", "What participants need before joining."],
  ["format", "Format", "Classroom, blended, and so on."],
  ["duration", "Duration", "For example: 1 day."],
  ["assessment", "Assessment", "Skills tests or exams."],
  ["completionCard", "Course completion card", "The card issued after the course."],
  ["fee", "Fee", "Only fill this in if you want the price shown publicly."],
];

export function ProgramEditor() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { doc, set, base, aliases } = useStore();
  const idx = doc.programs.findIndex((p: any) => p.id === id);
  const p = doc.programs[idx];
  const path = ["programs", idx];
  const isNew = p ? !base.programs.some((b: any) => b.id === p.id) : false;

  // keep learningAreas in step with the numbered write-ups, and start NRP-style programs with a list to edit
  const details: { title: string; text: string }[] | undefined = p?.learningDetails;
  useEffect(() => {
    if (!p) return;
    if (details === undefined) set([...path, "learningDetails"], (p.learningAreas as string[]).map((t) => ({ title: t, text: "" })));
    else {
      const titles = details.map((d) => d.title);
      if (JSON.stringify(titles) !== JSON.stringify(p.learningAreas)) set([...path, "learningAreas"], titles);
    }
  }, [JSON.stringify(details)]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!p && id && aliases[id]) nav(`/programs/${aliases[id]}`, { replace: true }); }, [p, id, aliases, nav]);
  if (!p) return <div className="card card-pad"><p>That program was not found.</p><Link to="/programs" className="btn btn-navy mt-3">Back to programs</Link></div>;

  const remove = async () => {
    if (!(await confirm({ title: `Delete ${p.title}?`, text: "The program page, its card and its inquiry option are removed when you publish. You can undo this with Discard before publishing.", confirm: "Delete program", danger: true }))) return;
    set("programs", doc.programs.filter((x: any) => x.id !== p.id).map((x: any, i: number) => ({ ...x, order: i + 1 })));
    toast.info("Program deleted. Press Save & publish to apply."); nav("/programs");
  };

  return (
    <>
      <Link to="/programs" className="mb-3 inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-ink-soft hover:text-mat"><ArrowLeft size={15} />All programs</Link>
      <PageHeader title={p.title || "New program"} text={p.published ? "This program is live on the website." : "This program is hidden. Turn on Show on website when it is ready."}
        actions={p.published ? <a className="btn btn-ghost btn-sm" href={`/programs/${p.slug}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={15} />View page</a> : undefined} />
      <div className="space-y-6">
        <Card title="Basics">
          <Toggle path={[...path, "published"]} label="Show on website" help="Controls the home page card, the programs page, the program page and the inquiry form option." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Text path={[...path, "title"]} label="Course title" placeholder="Basic Life Support" />
            <Text path={[...path, "acronym"]} label="Short name" max={12} help="Shown large on the card, for example BLS." />
            <Text path={[...path, "shortName"]} label="Name in the breadcrumb (optional)" nullable help="Use when the short name alone is unclear." />
            <Text path={[...path, "officialCourseName"]} label="Official course name (optional)" nullable help="Shown as a small line on the program page." />
            <div>
              <Text path={[...path, "slug"]} label="Web address" mono help={isNew ? <>Page address: <b>/programs/{p.slug || "..."}</b></> : <>Page address: <b>/programs/{p.slug}</b>. Changing it breaks old links, so only change it if you must.</>}
                also={(v) => [[[...path, "slug"], v.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-{2,}/g, "-").slice(0, 40)]]} />
              {isNew && <button type="button" className="btn btn-quiet btn-sm mt-1" onClick={() => set([...path, "slug"], slugify(p.title))}>Use the title</button>}
            </div>
            <Pick path={[...path, "icon"]} label="Icon" options={ICONS} />
          </div>
        </Card>
        <Card title="Card and top of the page" text="What visitors see on the home page and at the top of the program page.">
          <Text path={[...path, "cardSummary"]} label="Card summary" area rows={3} max={220} help="One or two sentences shown on the program card." />
          <Text path={[...path, "heroIntro"]} label="Page introduction" area rows={3} max={260} help="Shown under the title at the top of the program page." />
          <ImageField path={[...path, "image"]} label="Program photo" nullable help="Leave empty to show the colored course-letter tile." />
        </Card>
        <Card title="Overview" text="A few short paragraphs about the course.">
          <StringList path={[...path, "overview"]} label="Paragraphs" area rows={4} addLabel="Add a paragraph" min={1} />
        </Card>
        <Card title="What you will learn" text="Each item becomes a numbered row with a short description.">
          <ObjList hideLabel path={[...path, "learningDetails"]} addLabel="Add a topic" make={() => ({ title: "", text: "" })} summary={(d) => d.title}>
            {(ip) => (<><Text path={[...ip, "title"]} label="Topic" /><Text path={[...ip, "text"]} label="Short description" area rows={2} /></>)}
          </ObjList>
        </Card>
        <Card title="Course details" text="Leave a box empty to hide that row. Visitors are asked to contact you for anything left out.">
          <div className="grid gap-5 sm:grid-cols-2">
            {FACTS.map(([k, label, help]) => <Text key={k} path={[...path, "facts", k]} label={label} help={help} nullable area rows={2} />)}
          </div>
        </Card>
        <Card title="Google search listing" text="The title and description people see in search results.">
          <Text path={[...path, "seo", "title"]} label="Search title" max={70} />
          <Text path={[...path, "seo", "description"]} label="Search description" area rows={3} max={170} />
        </Card>
        <div className="flex justify-end"><button className="btn btn-danger" onClick={remove}><Trash2 size={15} />Delete this program</button></div>
      </div>
    </>
  );
}
