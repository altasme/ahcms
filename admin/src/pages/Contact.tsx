import { Card, PageHeader } from "../ui";
import { Text, Toggle, StringList } from "../fields";
import { useStore } from "../store";

export function toE164PH(display: string): string {
  const d = display.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d;
  if (d.startsWith("09")) return `+63${d.slice(1)}`;
  if (d.startsWith("63")) return `+${d}`;
  return d ? `+${d}` : "";
}
const viberFor = (e164: string) => `viber://chat?number=${encodeURIComponent(e164)}`;
const waFor = (e164: string) => `https://wa.me/${e164.replace(/\D/g, "")}`;

export function ContactPage() {
  const { get, set } = useStore();
  const alt: string = get("contact.alternativeTelephone") ?? "";
  const altE = get("contact.alternativeTelephoneE164") ?? "";
  const viberOn = !!get("contact.viberUrl");
  const waOn = !!get("contact.whatsappUrl");
  const setAlt = (v: string) => {
    const e = toE164PH(v);
    set("contact.alternativeTelephone", v || null);
    set("contact.alternativeTelephoneE164", e);
    if (viberOn) set("contact.viberUrl", viberFor(e));
    if (waOn) set("contact.whatsappUrl", waFor(e));
  };
  return (
    <>
      <PageHeader title="Contact details" text="Shown in the header, footer, contact page and mobile action bar. Phone links and the call button update automatically." />
      <div className="space-y-6">
        <Card title="Phone" text="Visitors tap these numbers to call.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Text path="contact.telephoneDisplay" label="Main phone number" placeholder="0917 123 4567" help="Written the way you want it shown." also={(v) => [["contact.telephoneE164", toE164PH(v)]]} />
            <Text path="contact.alternativeTelephone" label="Second phone number" placeholder="0933 123 4567" nullable help="Leave empty to hide it." also={(v) => [["contact.alternativeTelephoneE164", toE164PH(v)]]} />
          </div>
          {alt && (
            <div className="space-y-4 rounded-xl bg-[#F3F5F8] p-4">
              <Toggle label="Second number is on Viber" help="Adds a Viber button." on={viberOn} onChange={(v) => set("contact.viberUrl", v ? viberFor(altE) : null)} />
              <Toggle label="Second number is on WhatsApp" help="Adds a WhatsApp button." on={waOn} onChange={(v) => set("contact.whatsappUrl", v ? waFor(altE) : null)} />
              <button type="button" className="hidden" onClick={() => setAlt(alt)} />
            </div>
          )}
        </Card>
        <Card title="Email" text="Visitors who choose Send by Email get a prefilled message addressed to every inquiry email below.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Text path="contact.email" label="Email shown on the website" type="email" />
            <Text path="contact.alternativeEmail" label="Alternative email shown" type="email" nullable />
          </div>
          <StringList path="contact.inquiryRecipients" label="Inquiry emails" help="Every inquiry is addressed to all of these." addLabel="Add an email" min={1} placeholder="name@example.com" />
        </Card>
        <Card title="Facebook and messaging" text="Buttons for a link left empty are hidden, never broken.">
          <Text path="contact.facebookUrl" label="Facebook page" nullable placeholder="https://www.facebook.com/..." type="url" />
          <Text path="contact.messengerUrl" label="Messenger link" nullable placeholder="https://m.me/..." type="url" help="Opens a conversation with your page." />
          <Text path="contact.scheduleUrl" label="Where you post upcoming schedules" nullable placeholder="https://www.facebook.com/..." type="url" help="Used by the See Upcoming Schedules button." />
        </Card>
        <Card title="Office address" text="Used on the contact page, footer and Google Maps directions.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Text path="contact.address.line1" label="Address line 1" />
            <Text path="contact.address.line2" label="Address line 2" />
            <Text path="contact.address.locality" label="City or town" />
            <Text path="contact.address.region" label="Province" />
          </div>
          <Text path="contact.venueNote" label="Venue note" area rows={2} help="A short line about where courses are held." />
          <Text path="contact.mapUrl" label="Google Maps link (optional)" nullable type="url" placeholder="https://maps.google.com/..." help="Leave empty to build directions from the address." />
          <Text path="contact.hours" label="Office hours (optional)" nullable placeholder="Mon to Sat, 8 AM to 5 PM" help="Leave empty to hide office hours." />
        </Card>
      </div>
    </>
  );
}
