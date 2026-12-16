// SINGLE SOURCE OF TRUTH for copy, programs, gallery, contact, legal, SEO (spec section 7).
// No em dashes or en dashes anywhere in this file.

export type ImageRef = {
  src: string; // base path without size suffix, e.g. "/images/p04"
  width: number;
  height: number;
  alt: string;
  consentConfirmed: boolean; // star G6: false = placeholder or excluded
};

const img = (id: string, width: number, height: number, alt: string): ImageRef => ({
  src: `/images/${id}`, width, height, alt, consentConfirmed: true,
});

export type InquiryTypeId = "bls" | "acls" | "pals" | "heartsaver" | "nrp" | "institutional" | "general";

export const ORG = {
  name: "AHMCS Training Center",
  legalName: "AHMCS Training Center" as null | string, // star G7
  registration: null as null | string, // star G7
  acronymMeaning: null as null | string, // star G7
  logo: { src: "/logo", width: 1210, height: 1107, alt: "AHMCS Training Center logo" } as null | { src: string; width: number; height: number; alt: string },
  ahaStatus: {
    confirmed: false, // star G1: the affiliation line renders only when true
    line: "American Heart Association Training Site, aligned with Amity Public Safety Academy",
    itcName: "Amity Public Safety Academy",
    disciplines: [] as string[],
    sealImage: null as null | ImageRef, // star C1
  },
  description:
    "AHMCS Training Center conducts American Heart Association life support courses for healthcare professionals, hospitals, and organizations in Cavite and nearby areas.",
  tagline: "Advancing skills. Saving lives.",
  founded: "2011-10", // supplied by the client 2026-12-15
  mission: "To provide exceptional, hands-on CPR training that empowers students with the knowledge, skills, and practical experience necessary to excel as competent and compassionate healthcare professionals, contributing to the advancement of patient care and the health of our community." as null | string, // star C2, client supplied
  vision: "To be a vital resource for our community, providing accessible and affordable CPR training that empowers individuals to pursue fulfilling healthcare careers and improve their skills in resuscitation." as null | string, // star C2, client supplied
};

export type Program = {
  id: "bls" | "acls" | "pals" | "heartsaver" | "nrp";
  slug: string;
  acronym: string;
  shortName?: string;              // breadcrumb label when the acronym alone is unclear
  title: string;
  officialCourseName: string | null;
  order: number;
  published: boolean;
  programOwner: "aha" | "aap_aha";
  cardSummary: string;
  heroIntro: string;
  overview: string[];
  learningAreas: string[];
  learningDetails?: { title: string; text: string }[];   // optional write-up per area, shown on the program page
  facts: {
    intendedParticipants: string | null;
    prerequisites: string | null;
    format: string | null;
    duration: string | null;
    assessment: string | null;
    completionCard: string | null;
    fee: string | null;
  };
  image: ImageRef | null;
  icon: "heart-pulse" | "activity" | "baby";
  inquiryType: InquiryTypeId;
  seo: { title: string; description: string };
};

const nullFacts = {
  intendedParticipants: null, prerequisites: null, format: null, duration: null,
  assessment: null, completionCard: null, fee: null,
};

export const PROGRAMS: Program[] = [
  {
    id: "bls", slug: "bls", acronym: "BLS", title: "Basic Life Support", officialCourseName: null, order: 1,
    published: true, programOwner: "aha",
    cardSummary: "Learn to deliver high-quality CPR, use an AED, and act fast, on your own or as part of a team.",
    heroIntro: "The first minutes of a cardiac arrest matter. In BLS you practice the skills that keep blood moving until advanced help arrives.",
    overview: ["The American Heart Association's Basic Life Support course trains participants to promptly recognize several life-threatening emergencies, give high-quality chest compressions, deliver appropriate ventilations, and provide early use of an AED.", "You will not just watch. You perform each skill yourself, with an instructor guiding you."],
    learningAreas: ["CPR", "AED use", "Emergency response", "Practical skills development"],
    learningDetails: [
      { title: "High-quality CPR", text: "Practice chest compressions at 100 to 120 per minute and at least 5 cm deep for adults, with full chest recoil and few interruptions." },
      { title: "The chain of survival", text: "Recognize cardiac arrest quickly, call for help, and start CPR without delay." },
      { title: "AED use", text: "Use an automated external defibrillator on adults, children, and infants, and fit its steps into your CPR." },
      { title: "Rescue breaths", text: "Give breaths with a barrier device and a bag-mask, on your own and as a two-person team." },
      { title: "Choking relief", text: "Recognize and relieve choking in adults, children, and infants." },
      { title: "Team response", text: "Work as part of a resuscitation team, with clear roles and coaching on CPR quality." },
    ],
    facts: { ...nullFacts },
    image: img("p02", 2048, 1536, "Participants practicing chest compressions on adult manikins during a BLS course"),
    icon: "heart-pulse", inquiryType: "bls",
    seo: {
      title: "BLS Training in Cavite (AHA Basic Life Support) | AHMCS",
      description: "Hands-on AHA Basic Life Support training in Cavite: high-quality CPR, AED use, and team response. Send an inquiry to join an upcoming BLS course.",
    },
  },
  {
    id: "acls", slug: "acls", acronym: "ACLS", title: "Advanced Cardiovascular Life Support", officialCourseName: null, order: 2,
    published: true, programOwner: "aha",
    cardSummary: "Sharpen how you recognize and manage cardiac arrest and other cardiovascular emergencies, and how you work with your team.",
    heroIntro: "ACLS builds on your BLS skills so you can lead or support the response when a cardiovascular emergency gets serious.",
    overview: ["The ACLS course builds on the foundation of lifesaving BLS skills, with emphasis on high-quality CPR. ACLS students should be able to demonstrate proficiency in providing BLS care, including prioritizing chest compressions and integrating use of an AED, recognize and manage respiratory arrest, and recognize and manage cardiac arrest until termination of resuscitation or transfer of care, including post-cardiac arrest care.", "The focus is the team: who does what, and how you communicate it while a resuscitation is happening."],
    learningAreas: ["Advanced cardiovascular emergency response", "Resuscitation", "Teamwork and communication"],
    learningDetails: [
      { title: "BLS first", text: "Show high-quality BLS, with chest compressions prioritized and the AED integrated into care." },
      { title: "Rhythm recognition", text: "Read cardiac rhythms and decide how to treat them, including shockable and non-shockable arrest rhythms." },
      { title: "Cardiac arrest care", text: "Work through the cardiac arrest algorithm, including defibrillation and medication steps, until circulation returns or care is transferred." },
      { title: "Unstable slow and fast rhythms", text: "Recognize and manage bradycardia and tachycardia in a patient who is becoming unstable." },
      { title: "Acute coronary syndromes and stroke", text: "Recognize these emergencies early and start the right first steps of care." },
      { title: "Airway and post-cardiac arrest care", text: "Support the airway and breathing, manage respiratory arrest, and care for the patient after circulation returns." },
      { title: "Team leadership", text: "Lead or take part in a resuscitation team with defined roles and closed-loop communication." },
    ],
    facts: { ...nullFacts },
    image: img("p16", 1440, 1080, "Instructor demonstrating a monitor and defibrillator beside a resuscitation algorithm poster"),
    icon: "activity", inquiryType: "acls",
    seo: {
      title: "ACLS Training Philippines (AHA Advanced Cardiovascular Life Support) | AHMCS",
      description: "AHA ACLS training for healthcare professionals who manage cardiac arrest and cardiovascular emergencies. Send an inquiry to join an ACLS course.",
    },
  },
  {
    id: "pals", slug: "pals", acronym: "PALS", title: "Pediatric Advanced Life Support", officialCourseName: null, order: 3,
    published: true, programOwner: "aha",
    cardSummary: "Learn a clear, systematic approach to infants and children who are seriously ill or injured, from first assessment to cardiac arrest.",
    heroIntro: "Children are not small adults. PALS gives you a systematic way to spot trouble early and act on it.",
    overview: ["PALS teaches a systematic approach to assessing seriously ill or injured children. You will practice recognizing and managing respiratory emergencies, shock, arrhythmias, and cardiopulmonary arrest.", "You train as a team, so each member knows their role when it counts."],
    learningAreas: ["Pediatric assessment", "Respiratory emergencies", "Shock", "Arrhythmias", "Cardiopulmonary arrest", "Post-cardiac arrest care", "Team dynamics and communication"],
    learningDetails: [
      { title: "Pediatric assessment", text: "Use a structured approach to evaluate, identify, and intervene, starting with the pediatric assessment triangle: appearance, work of breathing, and circulation." },
      { title: "Respiratory emergencies", text: "Recognize respiratory distress and respiratory failure, and manage the airway and oxygen delivery." },
      { title: "Shock", text: "Recognize shock in infants and children and begin treatment suited to its type." },
      { title: "Arrhythmias", text: "Recognize and treat unstable slow and fast heart rhythms in children." },
      { title: "Cardiopulmonary arrest", text: "Perform high-quality CPR for infants and children and follow the pediatric cardiac arrest algorithm." },
      { title: "Post-cardiac arrest care", text: "Stabilize and monitor a child after circulation returns." },
      { title: "Team dynamics", text: "Work as a resuscitation team with clear roles and communication." },
    ],
    facts: { ...nullFacts, intendedParticipants: "Healthcare providers who respond to emergencies in infants and children, and personnel in emergency response, emergency medicine, intensive care, and critical care units." },
    image: img("p13", 1080, 1440, "Participants practicing infant resuscitation skills on manikins at a training table"),
    icon: "baby", inquiryType: "pals",
    seo: {
      title: "PALS Training Philippines (AHA Pediatric Advanced Life Support) | AHMCS",
      description: "AHA PALS training on pediatric assessment, respiratory emergencies, shock, arrhythmias, and arrest. Send an inquiry to join a PALS course.",
    },
  },
  {
    id: "heartsaver", slug: "heartsaver", acronym: "CPR", shortName: "Heartsaver CPR", title: "Heartsaver CPR", officialCourseName: null, order: 4,
    published: true, programOwner: "aha",
    cardSummary: "No medical background needed. Learn CPR and get the course completion card your job or regulations may require.",
    heroIntro: "Anyone can be the first to act in an emergency. Heartsaver CPR gets you ready, whatever your job and wherever you are.",
    overview: ["The Heartsaver CPR course is for anyone with little or no medical training who needs a course completion card for their job, regulatory (for example, OSHS), or other requirements, or anyone who wants to be prepared for an emergency in any setting.", "You will not just watch. You practice each skill yourself, with an instructor guiding you."],
    learningAreas: ["CPR", "Emergency preparedness", "Practical skills development"],
    learningDetails: [
      { title: "CPR for every age", text: "Learn the steps of CPR for adults, children, and infants, and practice them on manikins." },
      { title: "Using an AED", text: "Learn when and how to use an automated external defibrillator and follow its prompts." },
      { title: "Choking relief", text: "Learn what to do when an adult, child, or infant is choking." },
      { title: "Emergency preparedness", text: "Know when and how to call for help, and what to do until it arrives." },
      { title: "Hands-on practice", text: "Practice each skill yourself, with an instructor guiding you." },
    ],
    facts: { ...nullFacts, intendedParticipants: "Anyone with little or no medical training, in any workplace or setting." },
    image: img("p20", 1672, 941, "Participants practicing chest compressions on manikins during a training session in a hall"),
    icon: "heart-pulse", inquiryType: "heartsaver",
    seo: {
      title: "Heartsaver CPR Course in Cavite (AHA) | AHMCS Training Center",
      description: "AHA Heartsaver CPR for anyone, no medical background needed. Get ready for emergencies and a course completion card for work. Send an inquiry.",
    },
  },
  {
    id: "nrp", slug: "nrp", acronym: "NRP", title: "Neonatal Resuscitation Program", officialCourseName: null, order: 5,
    published: false, // star G3: flip to true only after authorization is confirmed
    programOwner: "aap_aha",
    cardSummary: "Build the knowledge and hands-on skills to support newborns at birth and respond to neonatal emergencies.",
    heroIntro: "Learn to support newborns at birth, from the first steps to advanced resuscitation.",
    overview: ["The Neonatal Resuscitation Program is an American Academy of Pediatrics program, developed in collaboration with the American Heart Association.", "NRP teaches an evidence-based approach to newborn care at birth and team-based neonatal resuscitation."],
    learningAreas: ["Initial assessment", "Airway management", "Breathing and ventilation", "Chest compressions", "Medications", "Teamwork and communication"],
    facts: { ...nullFacts },
    image: null, icon: "baby", inquiryType: "nrp",
    seo: {
      title: "Neonatal Resuscitation Program (NRP) Training | AHMCS",
      description: "Neonatal resuscitation training for healthcare professionals. Inquire about NRP courses.",
    },
  },
];

export const FEATURES = [
  { title: "Built for your role", text: "Structured life support courses for doctors, nurses, dentists, and other healthcare professionals.", icon: "graduation-cap" },
  { title: "Practice, not just slides", text: "You work with the manikins and equipment yourself, and your skills are tested, not just your notes.", icon: "hand-heart" },
  { title: "Taught by AHA instructors", text: "Your course is led by American Heart Association instructors.", icon: "user-check" },
  { title: "Current guidelines", text: "What you learn follows current American Heart Association materials.", icon: "book-open-check" },
  { title: "Train like a team", text: "Practice who does what, and how to call it out, before the real emergency.", icon: "users" },
  { title: "We come to your team", text: "Hospitals, clinics, and organizations can book group training for their staff.", icon: "building-2" },
] as const;

export type Institution = { name: string; permission: boolean; logo: ImageRef | null; caption: string | null };
export const INSTITUTIONS: Institution[] = []; // star C4

export type Instructor = { name: string; designation: string; qualifications: string[]; specialties: string[]; photo: ImageRef | null; consent: boolean };
export const INSTRUCTORS: Instructor[] = []; // star C3

export type GalleryCategory = "bls" | "acls" | "pals" | "nrp" | "institutional" | "facilities";
export type GalleryItem = {
  id: string; image: ImageRef; altText: string; caption: string | null;
  category: GalleryCategory; featured: boolean; consentConfirmed: boolean; takenOn: string | null;
};
const g = (id: string, w: number, h: number, alt: string, category: GalleryCategory, featured = false): GalleryItem => ({
  id, image: img(id, w, h, alt), altText: alt, caption: null, category, featured, consentConfirmed: true, takenOn: null,
});
// Photos supplied by AHMCS from its own page. Consent confirmed by the client (star G6).
export const GALLERY: GalleryItem[] = [
  g("p04", 2048, 1536, "Participants practicing chest compressions on manikins in a training hall", "bls", true),
  g("p02", 2048, 1536, "Participants practicing CPR on adult manikins on floor mats during a BLS course", "bls"),
  g("p18", 1440, 1080, "A group of training participants and instructors gathered after a session", "institutional", true),
  g("p08", 2048, 1536, "Two participants practicing chest compressions on a manikin", "bls"),
  g("p10", 2048, 1536, "A large group of participants seated in a hall at an institutional training session", "institutional"),
  g("p01", 2048, 1536, "Instructors guiding a participant through resuscitation skills on a manikin", "bls"),
  g("p11", 1440, 1080, "Participants and an instructor practicing compressions during a group course", "bls"),
  g("p06", 2048, 1537, "Participants holding course materials in a group photo with instructors", "institutional"),
  g("p09", 2048, 1536, "Participants practicing resuscitation skills across a training room", "bls"),
  g("p00", 1081, 1075, "A large group of participants seated together on the floor of a hall", "institutional"),
  g("p07", 2048, 1536, "Training room set up with manikin stations and an instructor addressing participants", "bls"),
  g("p17", 1440, 1080, "Long training room set with tables and manikin mats for a group course", "facilities"),
  g("p03", 2048, 1536, "Instructor demonstrating airway skills on a manikin to participants", "bls"),
  g("p12", 1080, 1440, "Participants practicing resuscitation near a Basic Life Support banner", "bls"),
  g("p14", 1080, 1440, "Instructors and participants working at manikin stations in front of a Basic Life Support banner", "bls"),
  g("p16", 1440, 1080, "Instructor demonstrating a monitor and defibrillator beside a resuscitation algorithm poster", "acls"),
  g("p13", 1080, 1440, "Participants practicing infant resuscitation skills on manikins at a training table", "pals"),
  g("p20", 1672, 941, "Participants practicing chest compressions on manikins during a training session in a hall", "bls"),
  g("p21", 1672, 941, "Two instructors demonstrating airway skills beside Basic Life Support and Advanced Cardiovascular Life Support banners", "bls"),
  g("p22", 1672, 941, "Participants and instructors holding course papers in a group photo", "institutional"),
  g("p23", 1672, 941, "Participants and instructors standing together after a training session", "institutional"),
  g("p24", 1672, 941, "A large group of participants seated in a hall at an institutional training session", "institutional"),
  g("p26", 2048, 1536, "Participants practicing CPR on manikins on floor mats in a bright training hall", "bls"),
  g("p25", 1080, 1440, "Participants practicing with AED trainers and manikins on the floor", "bls"),
  g("p31", 2048, 1536, "A large group of participants holding course papers in a group photo after a training session", "institutional"),
  g("p27", 2048, 1536, "Participants seated in a circle around manikins during an instructor-led session", "bls"),
  g("p29", 2048, 1536, "Participants and an instructor practicing resuscitation on a manikin with monitor leads", "acls"),
  g("p28", 1536, 2048, "Healthcare workers practicing on infant manikins at a table", "pals"),
  g("p30", 1440, 1080, "Participants practicing bag-mask ventilation on a manikin while an instructor looks on", "bls"),
  g("p35", 2048, 1536, "Participants and instructors at a manikin station with an intravenous line setup", "acls"),
  g("p33", 1432, 640, "An instructor presenting beside a patient monitor during an EMS Week training event", "institutional"),
  g("p34", 2048, 1536, "Instructors demonstrating airway management on adult and infant manikins", "acls"),
  g("p32", 1080, 1440, "Basic Life Support and Advanced Cardiovascular Life Support course banners at a training venue", "facilities"),
];

export const MEDIA = {
  hero: img("p04", 2048, 1536, "Participants practicing chest compressions on manikins during a training session"),
  intro: img("p11", 1440, 1080, "Participants and an instructor practicing compressions during a group course"),
  aboutHero: img("p18", 1440, 1080, "A group of training participants and instructors gathered after a session"),
  institutional: img("p19", 1600, 1200, "Participants holding course materials in a group photo with instructors"),
};

// Hero slideshow: consented training photos, landscape only. First slide is the LCP image.
export const HERO_SLIDES = [
  { image: img("p24", 1672, 941, "A large group of participants seated in a hall at an institutional training session"), position: "50% 50%" },
  { image: img("p20", 1672, 941, "Participants practicing chest compressions on manikins during a training session in a hall"), position: "50% 68%" },
  { image: img("p21", 1672, 941, "Two instructors demonstrating airway skills beside Basic Life Support and Advanced Cardiovascular Life Support banners"), position: "50% 62%" },
  { image: img("p22", 1672, 941, "Participants and instructors holding course papers in a group photo"), position: "50% 48%" },
  { image: img("p23", 1672, 941, "Participants and instructors standing together after a training session"), position: "50% 55%" },
];

export const CONTACT = {
  telephoneDisplay: "0917 529 9595", telephoneE164: "+639175299595", // star G5 confirm
  alternativeTelephone: "0933 081 2970" as null | string, // client supplied; also on Viber and WhatsApp
  alternativeTelephoneE164: "+639330812970",
  viberUrl: "viber://chat?number=%2B639330812970" as null | string,
  whatsappUrl: "https://wa.me/639330812970" as null | string,
  email: "adsayao@ahmcstc.com", // star G5 confirm
  emailConfirmed: true, // both inboxes confirmed by the client
  alternativeEmail: "ahmcstc@gmail.com",
  inquiryRecipients: ["adsayao@ahmcstc.com", "ahmcstc@gmail.com"], // prefilled mailto goes to both
  facebookUrl: "https://www.facebook.com/AHMCSErvices" as null | string,
  // Branches and their Facebook pages, client supplied. Central Luzon and Baguio arrived with the same link: confirm Baguio.
  branches: [
    { name: "Cavite", url: "https://www.facebook.com/share/1Ebrzzsyg1/" },
    { name: "Central Luzon", url: "https://www.facebook.com/share/1AEecx8dbD/" },
    { name: "Northern Luzon", url: "https://www.facebook.com/share/1CzFhVqBv1/" },
    { name: "Cebu", url: "https://www.facebook.com/share/1D7GPUVNGF/" },
    { name: "Baguio", url: "https://www.facebook.com/share/1AEecx8dbD/" },
  ] as { name: string; url: string }[],
  messengerUrl: "https://m.me/AHMCSErvices" as null | string,
  scheduleUrl: "https://www.facebook.com/AHMCSErvices" as null | string,
  address: {
    line1: "Room 432, Medical Arts Center",
    line2: "De La Salle University Medical Center",
    locality: "Dasmariñas", region: "Cavite", country: "PH",
  },
  mapUrl: null as null | string,
  venueNote: "Course venues may vary by schedule. We confirm the venue when you inquire.",
  hours: null as null | string,
};

export const LEGAL = {
  ahaDisclaimer: null as null | string, // star G2
  privacyStatus: "approved" as "draft" | "approved",
  privacyContact: "For privacy questions or requests, contact the AHMCS Training Center office at 0917 529 9595 or send us a message on our Facebook page. Please write \"Privacy request\" at the start of your message so it reaches the right person. We respond to privacy requests as soon as we can." as null | string, // star C10
  privacySections: [
    { heading: "Who we are", body: "AHMCS Training Center provides life support training. Our office is at Room 432, Medical Arts Center, De La Salle University Medical Center, Dasmariñas, Cavite." },
    { heading: "What the inquiry form asks for", body: "Your name, email address, contact number, inquiry type, and message. You may also add your organization, preferred training date, and number of participants." },
    { heading: "Why we ask", body: "To respond to your inquiry and arrange training." },
    { heading: "How it is handled", body: "This website does not collect or store form entries. The form prepares a message on your device. You send it from your own email app or Messenger, and we receive it there." },
    { heading: "Patient and health information", body: "Please do not include patient information or personal health details in any message to us." },
    { heading: "Who can see it", body: "Authorized AHMCS staff." },
    { heading: "How long we keep it", body: "Inquiry emails and messages are kept only as long as needed to respond and arrange training." },
    { heading: "Website hosting and analytics", body: "The site is hosted by Cloudflare. We use Cloudflare Web Analytics, which measures visits without cookies." },
    { heading: "Your rights", body: "Under the Data Privacy Act of 2012 (RA 10173) you have the right to be informed, to access, object, correct, and erase your data, to data portability, and to file a complaint with the National Privacy Commission." },
    { heading: "Changes to this policy", body: "We will post any changes on this page." },
  ] as { heading: string; body: string }[],
  phase2Sections: [
    { heading: "Automatic delivery", body: "When you send the form, it is delivered to our team by email through Cloudflare and Resend. It is not stored in a website database." },
    { heading: "Spam checks and confirmation", body: "We run automated checks to block spam, and we send a confirmation email to the address you provide." },
  ] as { heading: string; body: string }[],
  draftBanner: "Draft, pending approval by AHMCS Training Center",
  privacyContactLabel: "Privacy contact",
};

export const SEO = {
  siteUrl: "https://ahmcs.altasme.com",
  defaultOgImage: "/og/default.png",
  routes: {
    "/": { title: "AHA BLS, ACLS, PALS & Heartsaver CPR Training in Cavite | AHMCS Training Center", description: "Hands-on AHA life support courses in Cavite, training healthcare professionals since 2011. Send an inquiry for BLS, ACLS, PALS, or Heartsaver CPR training." },
    "/about": { title: "About Us | AHMCS Training Center", description: "AHMCS Training Center teaches life support skills to healthcare professionals and teams in Cavite, with hands-on, guideline-based courses." },
    "/about#confirmed": { title: "About Us | AHMCS Training Center, AHA Training Site in Cavite", description: "AHMCS Training Center is an AHA Training Site aligned with Amity Public Safety Academy, training healthcare professionals and teams." },
    "/programs": { title: "Life Support Training Programs | AHMCS Training Center", description: "Find the right BLS, ACLS, PALS, or Heartsaver CPR course for your role. Train on your own, or bring your whole team for group training." },
    "/gallery": { title: "Training Gallery | AHMCS Training Center", description: "See how AHMCS trains: photos from our life support courses and institutional training sessions." },
    "/contact": { title: "Contact & Training Inquiries | AHMCS Training Center", description: "Ask about BLS, ACLS, PALS, or Heartsaver CPR training, or group training for your institution. Call, message us, or send an inquiry." },
    "/privacy-policy": { title: "Privacy Policy | AHMCS Training Center", description: "How AHMCS Training Center handles information sent through this website." },
  } as Record<string, { title: string; description: string }>,
  notFound: { title: "Page not found | AHMCS Training Center", description: "The page you are looking for does not exist or has moved." },
};

// Drafted copy (spec Appendix D). Star G9 approval needed.
// Track record figures supplied by the client on 2026-12-15. Keep them exactly as supplied.
export const PROOF = {
  title: "Our track record",
  items: [
    { value: 2011, suffix: "", label: "Established in October", sr: "Established October 2011", count: false },
    { value: 5000, suffix: "+", label: "Students trained", sr: "More than 5,000 students trained", count: true },
    { value: 300, suffix: "+", label: "Trainings conducted all over the Philippines", sr: "More than 300 trainings conducted all over the Philippines", count: true },
  ],
};

export const HOME = {
  hero: {
    eyebrow: "AHA life support training in Cavite",
    title: ["Advancing skills.", "Saving lives."],
    text: "When a patient collapses, seconds matter. Train hands-on, practice as a team, and walk into your next emergency ready to act.",
    tabsLabel: "Courses we offer",
    slidesLabel: "Training photos",
    pause: "Pause slideshow",
    play: "Play slideshow",
    goTo: "Show photo",
  },
  marquee: ["BLS", "ACLS", "PALS", "Heartsaver CPR", "Group training", "Hands-on skills", "Dasmariñas, Cavite"],
  pace: {
    title: "Find the pace",
    text: "Compressions run at 100 to 120 a minute. Feel what 110 is like.",
    on: "Play the beat",
    off: "Stop the beat",
    unit: "per minute",
  },
  trustAudience: "Courses for healthcare professionals and institutions",
  trustAha: "American Heart Association Training Site",
  trustAligned: "Aligned with Amity Public Safety Academy",
  intro: {
    title: "In an emergency, you do what you have practiced.",
    text: [
      "That is why we keep the slides short and the practice long. At AHMCS Training Center you work through each skill with your own hands, with instructors who correct you before it counts.",
      "Come on your own, or bring your whole team. Either way, you leave knowing the steps and ready to use them.",
    ],
  },
  programs: { eyebrow: "Training programs", title: "Pick your course. Build the skills.", text: "Not sure which one fits your role? Tell us where you work and we will point you to the right course." },
  why: { eyebrow: "Why AHMCS", title: "Train the way you will respond." },
  institutional: {
    eyebrow: "Institutional training",
    title: "Strengthening healthcare teams through professional training.",
    text: "When the whole team trains together, everyone knows their role and speaks the same language in an emergency. We organize group courses for hospitals, clinics, and organizations, and we confirm the venue with you.",
    benefits: ["Group courses for your hospital, clinic, or organization", "Team roles and communication practiced together", "Hands-on emergency response practice", "We coordinate the schedule and venue with you"],
    trainedHeading: "Institutions we have trained",
  },
  gallery: { eyebrow: "Training gallery", title: "See how we train.", button: "View Training Gallery" },
  cta: { title: "Be ready when every second matters.", text: "Tell us the course you need, when you would like to train, and how many people are joining. We will take it from there." },
  contact: { title: "Talk to us", callTitle: "Call", messageTitle: "Message", visitTitle: "Visit", emailPrefix: "Or email us at" },
};

export const ABOUT = {
  title: "We train the people others count on in an emergency.",
  text: "AHMCS Training Center teaches life support skills to healthcare professionals and teams in Cavite, with hands-on practice you will remember.",
  whoTitle: "Who we are",
  whoAffiliation: "AHMCS Training Center is an American Heart Association Training Site aligned with Amity Public Safety Academy.",
  who: "Established in October 2011, AHMCS Training Center has trained more than 5,000 students through more than 300 trainings held all over the Philippines. We conduct AHA life support courses for doctors, nurses, dentists, and other healthcare professionals, and we organize group training for hospitals, clinics, and organizations. You learn from guideline-based instruction, then you practice with your own hands until the steps feel natural, so you are ready to act in a real emergency.",
  missionTitle: "Mission",
  visionTitle: "Vision",
  philosophyTitle: "How we train",
  philosophy: [
    { title: "Evidence-based knowledge", text: "What you learn follows published resuscitation guidance." },
    { title: "Practical skills", text: "You practice every skill with your own hands." },
    { title: "Effective communication", text: "You rehearse clear calls and clear replies with your team." },
    { title: "Teamwork", text: "You work through scenarios together, each person with a role." },
    { title: "Emergency preparedness", text: "Practice is aimed at what you may face on duty." },
    { title: "Continuous professional development", text: "Skills fade, so training is worth repeating." },
  ],

  instructorsTitle: "Instructors",
};

export const PROGRAMS_PAGE = {
  title: "Find the course that fits your role.",
  text: "Life support courses for healthcare professionals. Train on your own, or bring your whole team.",
  view: "View Program",
  audienceLabel: "For",
  unsureTitle: "Not sure which program is right for you?",
  unsureText: "Tell us your role and where you work, and we will help you choose the right course.",
  scheduleText: "Looking for the next course date? We post upcoming dates on our Facebook page.",
};

export const PROGRAM_PAGE = {
  explore: "Explore",
  overview: "Overview",
  learn: "What you will learn",
  learnIntro: "Each part of the course is practiced, not just explained. Course content follows American Heart Association materials.",
  details: "Course details",
  factLabels: {
    intendedParticipants: "Intended participants", prerequisites: "Prerequisites", format: "Format",
    duration: "Duration", assessment: "Assessment", fee: "Fee",
  },
  askLine: "Want the details on duration, requirements, and fees? Just ask us.",
  askLink: "Ask about this course",
  cardTitle: "Course completion card",
  cardNote: "Cards are issued to participants who successfully complete the course requirements.",
  verify: "How to verify an AHA eCard",
  verifyUrl: "https://cpr.heart.org/en/resources/course-card-information",
  ctaTitle: "Ready to train?",
  ctaText: "Send us your preferred date and group size, and ask anything about the course. We will help you take it from there.",
  others: "Other programs",
  breadcrumbPrograms: "Training Programs",
};

export const GALLERY_PAGE = {
  title: "Training gallery",
  text: "See what a session is really like: our courses, our participants, our hands-on practice.",
  filterLabel: "Filter photos",
  all: "All",
  categories: {
    bls: "BLS Training", acls: "ACLS Training", pals: "PALS Training", nrp: "NRP Training",
    institutional: "Institutional Training", facilities: "Training Facilities",
  } as Record<GalleryCategory, string>,
  none: "Curious what a session is like? Ask our team.",
  statPhotos: "Photos from our sessions", statSince: "Training since",
  countLabel: "photos",
  viewPhoto: "View photo",
  moreTitle: "There is more on Facebook.",
  moreText: "We post new photos and upcoming course dates on our Facebook page.",
  moreButton: "Follow Us on Facebook",
  open: "Open photo", previous: "Previous photo", next: "Next photo", close: "Close", of: "of", dialog: "Photo viewer",
};

export const CONTACT_PAGE = {
  title: "Let's get you trained.",
  text: "Tell us the course, your preferred date, and how many people are joining. Call, message, or send an inquiry, whichever is easiest for you.",
  formTitle: "Send a training inquiry",
  directTitle: "Prefer to talk? Reach us directly",
  messengerNote: "When you message us, tell us the course, your preferred date, and the number of participants.",
  altEmail: "Alternative email",
  branchesTitle: "Find your nearest branch.",
  branchesText: "AHMCS Training Center has branches in Cavite, Central Luzon, Northern Luzon, Baguio, and Cebu. Message the branch closest to you.",
  branchLink: "Visit page",
  branchPrefix: "AHMCS Training Center",
  branchesNav: "Our branches",
  altNumber: "Second number",
  viberWhatsapp: "Viber / WhatsApp",
  officeLabel: "Office",
  directions: "Get directions",
};

export const NAV = {
  links: [
    { label: "Home", to: "/" },
    { label: "About Us", to: "/about" },
    { label: "Training Programs", to: "/programs" },
    { label: "Training Gallery", to: "/gallery" },
    { label: "Contact Us", to: "/contact" },
  ],
  inquireShort: "Inquire",
  messageShort: "Message",
  callShort: "Call",
  menuOpen: "Open menu", menuClose: "Close menu", skip: "Skip to main content", backToTop: "Back to top",
  home: "Home", primaryLabel: "Primary", breadcrumbLabel: "Breadcrumb",
  quickLinks: "Quick links", programsHeading: "Training programs", contactHeading: "Contact",
  rights: "All rights reserved.", privacy: "Privacy Policy", builtBy: "Website by Altaventures", builtByUrl: "https://www.altasme.com",
};

export const NOT_FOUND = { title: "Page not found.", text: "The page you are looking for does not exist or has moved." };

export const PLACEHOLDER = { phoneSoon: "Contact details coming soon" };

export const FORM = {
  version: "1" as const,
  headingId: "Send a training inquiry",
  required: "Required",
  labels: {
    inquiryType: "Inquiry type", fullName: "Full name", email: "Email", phone: "Contact number",
    organization: "Organization / Hospital", participants: "Number of participants",
    preferredDate: "Preferred training date", message: "Message",
  },
  helpers: {
    phone: "For example, 0917 123 4567.",
    message: "Please do not include patient information or personal health details.",
    preferredDate: "Tentative is fine.",
    institutionalGroup: "Helps us plan group size and venue.",
  },
  choose: "Choose one",
  typeLabels: {
    bls: "BLS Training", acls: "ACLS Training", pals: "PALS Training", heartsaver: "Heartsaver CPR Training", nrp: "NRP Training",
    institutional: "Institutional / Group Training", general: "General Inquiry",
  } as Record<InquiryTypeId, string>,
  consent: "I agree that AHMCS Training Center may use these details to respond to my inquiry, as described in the",
  consentLink: "Privacy Policy",
  privacyNotice: "We use your details only to respond to this inquiry. Please do not include patient information. See our",
  submit: { handoff: "Prepare My Inquiry", preview: "Send Inquiry", live: "Send Inquiry" },
  handoffNext: "Next, you will choose to send it by email or Messenger.",
  errorSummary: "Please fix the following before continuing:",
  errors: {
    fullName: "Please enter your full name.",
    email: "That email address does not look right. Please check it.",
    phone: "Please enter a valid contact number, for example 0917 123 4567.",
    inquiryType: "Please choose what you would like to inquire about.",
    message: "Please tell us a little more (at least 10 characters).",
    organization: "Organization name is too long.",
    preferredDate: "Choose today or a later date.",
    participants: "Enter a number from 1 to 500.",
    consent: "Please tick the box so we can respond to your inquiry.",
  },
  handoff: {
    heading: "Your inquiry is ready to send",
    text: "Choose how to send it. We receive your inquiry once you press Send in your email app or Messenger.",
    sendEmail: "Send by Email",
    emailAfter: "Your email app should now be open with your inquiry. Press Send there to reach us. If nothing opened, use Copy instead.",
    copyMessenger: "Copy and Message on Facebook",
    copiedMessenger: "Copied. Paste it into Messenger and press Send.",
    copy: "Copy inquiry text",
    copied: "Copied.",
    callPrefix: "Or call",
    edit: "Edit my inquiry",
    textLabel: "Your inquiry text",
  },
  preview: {
    banner: "Preview only: nothing is sent",
    heading: "Preview: this is the confirmation visitors will see once automatic sending is switched on. Nothing was sent.",
  },
  success: {
    heading: "Inquiry received",
    body: "Thank you for contacting AHMCS Training Center! Your inquiry has been received. Our team will get in touch with you regarding your request.",
    reference: "Reference:",
    urgent: "For urgent questions, call",
    again: "Send another inquiry",
  },
  failure: {
    alert: "Your inquiry could not be sent. Please try again, or send it another way:",
    previewLabel: "Preview of the error state",
    previewShow: "Show error state preview",
  },
  sourceLine: "Sent from the AHMCS website",
  mailtoContinued: "(continued: please add the rest before sending)",
};

export const CTA_LABELS = {
  inquire: "Inquire About Training",
  programs: "Explore Programs",
  institutional: "Ask About Institutional Training",
  program: "Inquire About This Program",
  contactTeam: "Talk to Our Team",
  learnMore: "Meet AHMCS",
  call: "Call Now",
  email: "Email Us",
  messenger: "Message Us on Facebook",
  viber: "Viber",
  whatsapp: "WhatsApp",
  schedules: "See Upcoming Schedules on Facebook",
  viewGallery: "View Training Gallery",
};
