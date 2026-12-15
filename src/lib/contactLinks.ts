import { CONTACT } from "../content/site";

export const telHref = () => `tel:${CONTACT.telephoneE164}`;
export const altTelHref = () => `tel:${CONTACT.alternativeTelephoneE164}`;
export const mailtoBase = () => `mailto:${CONTACT.email}`;
export function directionsHref() {
  if (CONTACT.mapUrl) return CONTACT.mapUrl;
  const a = CONTACT.address;
  const q = [a.line1, a.line2, a.locality, a.region, "Philippines"].join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
export function addressLines() {
  const a = CONTACT.address;
  return [a.line1, a.line2, `${a.locality}, ${a.region}`];
}
