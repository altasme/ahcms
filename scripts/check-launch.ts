// Launch gates (spec 14 M5). G1 and G2 were waived by the client direction on 2026-12-14. deploy:production stops while any gate is open.
import * as S from "../src/content/site";

const open: string[] = [];
if (!S.ORG.logo) open.push("G4 logo missing");
if (!S.CONTACT.messengerUrl || !S.CONTACT.facebookUrl) open.push("G5 Facebook page not set");
if (!S.CONTACT.emailConfirmed) open.push("G5 inquiry inbox not chosen (Send by Email is disabled)");
if (S.GALLERY.some((g) => !g.consentConfirmed) || Object.values(S.MEDIA).some((m) => !m.consentConfirmed)) open.push("G6 photo consent not confirmed for every photo in use");
if (!S.ORG.legalName) open.push("G7 registered business name missing");
if (S.LEGAL.privacyStatus === "draft") open.push("C10 privacy policy still a draft");
if (process.env.VITE_PHOTO_REVIEW === "1") open.push("VITE_PHOTO_REVIEW must not be set for production");

if (open.length) {
  console.error("Launch gates open:\n" + open.map((o) => " - " + o).join("\n"));
  process.exit(1);
}
console.log("launch gates closed");
