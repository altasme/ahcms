// Hard launch gates (spec 14 M5). deploy:production stops while any gate is open.
import * as S from "../src/content/site";

const open: string[] = [];
if (!S.ORG.ahaStatus.confirmed) open.push("G1 AHA Training Site status not confirmed by APSA");
if (!S.LEGAL.ahaDisclaimer) open.push("G2 AHA course-fee disclaimer text missing");
if (!S.ORG.logo) open.push("G4 logo missing");
if (!S.CONTACT.emailConfirmed || !S.CONTACT.messengerUrl) open.push("G5 inquiry inbox or Facebook page not confirmed");
if (S.GALLERY.some((g) => !g.consentConfirmed) || Object.values(S.MEDIA).some((m) => !m.consentConfirmed)) open.push("G6 photo consent not confirmed for every photo in use");
if (!S.ORG.legalName) open.push("G7 registered business name missing");
if (S.LEGAL.privacyStatus === "draft") open.push("C10 privacy policy still a draft");
if (process.env.VITE_PHOTO_REVIEW === "1") open.push("VITE_PHOTO_REVIEW must not be set for production");

if (open.length) {
  console.error("Launch gates open:\n" + open.map((o) => " - " + o).join("\n"));
  process.exit(1);
}
console.log("launch gates closed");
