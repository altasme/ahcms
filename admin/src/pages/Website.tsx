import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, PageHeader, Tabs } from "../ui";
import { Text, Toggle, Pick, StringList, ObjList, ImageField } from "../fields";
import { useStore } from "../store";
import { usePicker } from "../media";
import { imgDefault } from "../../../src/lib/img";

type Tab = "home" | "images" | "track" | "about" | "gallery" | "pages" | "search";
const FOCUS = [{ value: "50% 25%", label: "Top" }, { value: "50% 50%", label: "Center" }, { value: "50% 68%", label: "Lower" }, { value: "50% 85%", label: "Bottom" }];
const ICONS = ["graduation-cap", "hand-heart", "user-check", "book-open-check", "users", "building-2"].map((v) => ({ value: v, label: v.replace(/-/g, " ") }));
const CATEGORIES = [{ value: "bls", label: "BLS Training" }, { value: "acls", label: "ACLS Training" }, { value: "pals", label: "PALS Training" }, { value: "institutional", label: "Institutional Training" }, { value: "facilities", label: "Training Facilities" }];
const ROUTES: [string, string][] = [["/", "Home page"], ["/about", "About page"], ["/programs", "Programs page"], ["/gallery", "Gallery page"], ["/contact", "Contact page"], ["/privacy-policy", "Privacy page"]];

export function WebsitePage() {
  const [tab, setTab] = useState<Tab>("home");
  const { doc } = useStore();
  return (
    <>
      <PageHeader title="Website" text="Edit the words and photos on every page. Changes go live when you press Save & publish." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: "home", label: "Home page" }, { id: "images", label: "Photos & slideshow" }, { id: "track", label: "Track record" },
        { id: "about", label: "About page" }, { id: "gallery", label: "Gallery", count: doc.gallery.length }, { id: "pages", label: "Page headings" }, { id: "search", label: "Search listings" },
      ]} />
      {tab === "home" && <Home />}
      {tab === "images" && <Images />}
      {tab === "track" && <Track />}
      {tab === "about" && <About />}
      {tab === "gallery" && <GalleryTab />}
      {tab === "pages" && <Pages />}
      {tab === "search" && <Search />}
    </>
  );
}

function Home() {
  return (
    <div className="space-y-6">
      <Card title="Top of the page" text="The first thing visitors read.">
        <Text path="home.hero.eyebrow" label="Small line above the headline" />
        <StringList path="home.hero.title" label="Headline (one line per row)" min={1} addLabel="Add a line" help="Each row appears on its own line, in big letters." />
        <Text path="home.hero.text" label="Supporting text" area rows={3} />
        <StringList path="home.marquee" label="Scrolling banner words" addLabel="Add a word" />
      </Card>
      <Card title="Introduction">
        <Text path="home.intro.title" label="Heading" />
        <StringList path="home.intro.text" label="Paragraphs" area rows={3} addLabel="Add a paragraph" />
      </Card>
      <Card title="Programs section">
        <Text path="home.programs.title" label="Heading" />
        <Text path="home.programs.text" label="Text under the heading" area rows={2} />
      </Card>
      <Card title="Why choose AHMCS" text="The numbered list of reasons.">
        <Text path="home.why.title" label="Heading" />
        <ObjList hideLabel path="features" addLabel="Add a reason" make={() => ({ title: "", text: "", icon: "users" })} summary={(f) => f.title}>
          {(p) => (<><Text path={[...p, "title"]} label="Title" /><Text path={[...p, "text"]} label="Text" area rows={2} /><Pick path={[...p, "icon"]} label="Icon" options={ICONS} /></>)}
        </ObjList>
      </Card>
      <Card title="Group and institutional training">
        <Text path="home.institutional.title" label="Heading" />
        <Text path="home.institutional.text" label="Text" area rows={4} />
        <StringList path="home.institutional.benefits" label="Benefit lines" addLabel="Add a benefit" />
      </Card>
      <Card title="Gallery and closing sections">
        <Text path="home.gallery.title" label="Gallery section heading" />
        <Text path="home.cta.title" label="Closing call-to-action heading" />
        <Text path="home.cta.text" label="Closing call-to-action text" area rows={2} />
      </Card>
    </div>
  );
}

function Images() {
  const { get, set } = useStore();
  const { pick } = usePicker();
  const slides: any[] = get("heroSlides") ?? [];
  const add = async () => { const p = await pick(); if (p) set("heroSlides", [...slides, { image: { ...p, alt: p.alt || "" }, position: "50% 50%" }]); };
  return (
    <div className="space-y-6">
      <Card title="Home page slideshow" text="Wide photos work best (16:9). The first photo loads first, so choose your strongest one." actions={<button className="btn btn-ghost btn-sm" onClick={add}><Plus size={15} />Add photo</button>}>
        <ObjList hideLabel noAdd path="heroSlides" min={1} make={() => ({})} summary={(s, i) => `Slide ${i + 1}${s.image?.alt ? `: ${s.image.alt}` : ""}`} thumb={(s) => (s.image ? imgDefault(s.image) : null)}>
          {(p) => (<><ImageField path={[...p, "image"]} label="Photo" aspect="aspect-video" /><Pick path={[...p, "position"]} label="Which part of the photo to keep when cropped" options={FOCUS} help="Move the focus if faces are being cut off." /></>)}
        </ObjList>
      </Card>
      <Card title="Section photos" text="Photos beside the text on the home and About pages.">
        <div className="grid gap-6 lg:grid-cols-2">
          <ImageField path="media.intro" label="Introduction photo" />
          <ImageField path="media.institutional" label="Group training photo" />
          <ImageField path="media.aboutHero" label="About page photo" />
          <ImageField path="media.hero" label="Photo used when the slideshow is unavailable" />
        </div>
      </Card>
    </div>
  );
}

function Track() {
  return (
    <div className="space-y-6">
      <Card title="Track record" text="The numbers strip on the home and About pages. Only use figures you can stand behind.">
        <Text path="proof.title" label="Section label" />
        <ObjList hideLabel path="proof.items" addLabel="Add a figure" startOpen make={() => ({ value: 0, suffix: "+", label: "", sr: "", count: true })} summary={(i) => `${i.value}${i.suffix} ${i.label}`}>
          {(p, item) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Text path={[...p, "value"]} label="Number" type="number" also={(v) => [[[...p, "value"], Number(v) || 0]]} />
                <Text path={[...p, "suffix"]} label="After the number" placeholder="+" max={3} help="For example + for 'more than'." />
              </div>
              <Text path={[...p, "label"]} label="Label" />
              <Text path={[...p, "sr"]} label="Full sentence for screen readers" help="For example: More than 5,000 students trained." />
              <Toggle path={[...p, "count"]} label="Count up when scrolled into view" help={item.count ? "The number animates." : "The number stays still."} />
            </>
          )}
        </ObjList>
        <Text path="org.founded" label="Year and month founded (YYYY-MM)" placeholder="2011-10" help="Used in the gallery heading and search data." />
      </Card>
    </div>
  );
}

function About() {
  return (
    <div className="space-y-6">
      <Card title="Page top">
        <Text path="about.title" label="Headline" />
        <Text path="about.text" label="Supporting text" area rows={2} />
      </Card>
      <Card title="Who we are">
        <Text path="about.who" label="Paragraph" area rows={6} />
        <Text path="org.mission" label="Mission" area rows={4} nullable help="Leave empty to hide the mission card." />
        <Text path="org.vision" label="Vision" area rows={4} nullable help="Leave empty to hide the vision card." />
      </Card>
      <Card title="How we train" text="The six tiles on the About page.">
        <ObjList hideLabel path="about.philosophy" addLabel="Add a tile" make={() => ({ title: "", text: "" })} summary={(t) => t.title}>
          {(p) => (<><Text path={[...p, "title"]} label="Title" /><Text path={[...p, "text"]} label="Sentence" area rows={2} /></>)}
        </ObjList>
      </Card>
      <Card title="Organization">
        <Text path="org.description" label="Short description of AHMCS" area rows={3} help="Used in the footer and search engines." />
        <Text path="org.tagline" label="Tagline" />
      </Card>
    </div>
  );
}

function GalleryTab() {
  const { get, set } = useStore();
  const { pick } = usePicker();
  const items: any[] = get("gallery") ?? [];
  const add = async () => {
    const p = await pick(); if (!p) return;
    set("gallery", [{ id: `g-${Date.now().toString(36)}`, image: { ...p, alt: "" }, altText: "", caption: null, category: "bls", featured: false, consentConfirmed: true, takenOn: null }, ...items]);
  };
  return (
    <Card title="Training gallery" text="New photos are added at the top. A category filter appears once it has 4 or more photos." actions={<button className="btn btn-ghost btn-sm" onClick={add}><Plus size={15} />Add photo</button>}>
      <ObjList hideLabel noAdd path="gallery" make={() => ({})} summary={(g, i) => g.altText || `Photo ${i + 1}`} thumb={(g) => (g.image ? imgDefault(g.image) : null)}>
        {(p, item) => (
          <>
            <ImageField path={[...p, "image"]} label="Photo" noAlt onPicked={(ph) => { if (!item.altText) return; ph.alt = item.altText; }} />
            <Text path={[...p, "altText"]} label="Description of the photo" area rows={2} help="Describe what the photo shows. This helps screen readers and search engines." also={(v) => [[[...p, "image", "alt"], v]]} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Pick path={[...p, "category"]} label="Category" options={CATEGORIES} />
              <Text path={[...p, "caption"]} label="Caption (optional)" nullable />
            </div>
            <Toggle path={[...p, "featured"]} label="Feature this photo" help="Featured photos are shown first on the home page." />
          </>
        )}
      </ObjList>
    </Card>
  );
}

function Pages() {
  return (
    <div className="space-y-6">
      <Card title="Programs page"><Text path="programsPage.title" label="Heading" /><Text path="programsPage.text" label="Text" area rows={2} /><Text path="programsPage.unsureTitle" label="'Not sure?' heading" /><Text path="programsPage.unsureText" label="'Not sure?' text" area rows={2} /></Card>
      <Card title="Gallery page"><Text path="galleryPage.title" label="Heading" /><Text path="galleryPage.text" label="Text" area rows={2} /></Card>
      <Card title="Contact page"><Text path="contactPage.title" label="Heading" /><Text path="contactPage.text" label="Text" area rows={2} /><Text path="contactPage.formTitle" label="Inquiry form heading" /></Card>
    </div>
  );
}

function Search() {
  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-[#D5DDE6] bg-white p-4 text-[13px] text-ink-soft">Search engines and social media may take days to pick up changes made here, and some previews keep showing the earlier text until the website is rebuilt.</p>
      {ROUTES.map(([r, label]) => (
        <Card key={r} title={label}>
          <Text path={["seo", r, "title"]} label="Search title" max={70} />
          <Text path={["seo", r, "description"]} label="Search description" area rows={3} max={170} />
        </Card>
      ))}
    </div>
  );
}
