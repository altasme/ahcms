import { CONTACT, CONTACT_PAGE, HOME } from "../../content/site";
import { CTA } from "../../lib/cta";
import { addressLines, altTelHref, directionsHref } from "../../lib/contactLinks";
import { Icon, type IconName } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";

function Cell({ icon, title, children, action, href, external }: { icon: IconName; title: string; children: React.ReactNode; action: string; href: string; external?: boolean }) {
  return (
    <div data-reveal="up" className="flex flex-col py-8 md:px-8 md:first:pl-0 md:last:pr-0">
      <h3 className="flex items-center gap-3 !text-2xl"><Icon name={icon} size={26} className="text-tape" />{title}</h3>
      <div className="mt-3 flex-1 text-[17px] text-ink-soft">{children}</div>
      <a href={href} className="link-arrow mt-4 text-mat" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{action}<Icon name="arrow" size={20} /></a>
    </div>
  );
}

export function ContactPreview() {
  return (
    <section className="section bg-floor" aria-labelledby="contact-h">
      <div className="wrap">
        <SectionHeading id="contact-h" title={HOME.contact.title} />
        <div data-reveal-stagger className="ruled mt-8 grid border-y-2 border-mat md:grid-cols-3 md:divide-x-2 md:divide-line [&>*+*]:md:border-t-0">
          <Cell icon="phone" title={HOME.contact.callTitle} action={CTA.call.label} href={CTA.call.href()}><p className="font-display text-4xl font-extrabold text-mat">{CONTACT.telephoneDisplay}</p>
            {CONTACT.alternativeTelephone && (
              <p className="mt-2 text-[15px]">
                <a href={altTelHref()} className="font-display text-2xl font-extrabold text-mat no-underline">{CONTACT.alternativeTelephone}</a>
                <span className="block">{CONTACT_PAGE.viberWhatsapp}:{" "}
                  {CONTACT.viberUrl && <a href={CONTACT.viberUrl} className="inline-block py-2 font-semibold">Viber</a>}{" · "}
                  {CONTACT.whatsappUrl && <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-semibold">WhatsApp</a>}
                </span>
              </p>
            )}</Cell>
          {CONTACT.messengerUrl && <Cell icon="message" title={HOME.contact.messageTitle} action={CTA.messenger.label} href={CONTACT.messengerUrl} external><p>{CONTACT_PAGE.messengerNote}</p></Cell>}
          <Cell icon="pin" title={HOME.contact.visitTitle} action={CONTACT_PAGE.directions} href={directionsHref()} external>
            {addressLines().map((l) => <p key={l}>{l}</p>)}<p className="mt-2 text-[15px]">{CONTACT.venueNote}</p>
          </Cell>
        </div>
        {CONTACT.emailConfirmed && (
          <p className="mt-6">{HOME.contact.emailPrefix}{" "}
            {CONTACT.inquiryRecipients.map((m, i) => <span key={m}>{i > 0 && " or "}<a href={`mailto:${m}`} className="inline-block whitespace-nowrap py-2">{m}</a></span>)}
          </p>
        )}
      </div>
    </section>
  );
}
