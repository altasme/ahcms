import { CONTACT, CONTACT_PAGE, HOME } from "../../content/site";
import { CTA } from "../../lib/cta";
import { addressLines, directionsHref } from "../../lib/contactLinks";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";

export function ContactPreview() {
  const box = "card flex flex-col gap-3 p-6";
  return (
    <section className="section bg-gray-light">
      <div className="wrap">
        <SectionHeading title={HOME.contact.title} />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className={box}>
            <Icon name="phone" className="text-blue-bright" />
            <h3 className="!text-xl">{HOME.contact.callTitle}</h3>
            <p className="flex-1 font-semibold text-navy">{CONTACT.telephoneDisplay}</p>
            <Button href={CTA.call.href()} variant="secondary">{CTA.call.label}</Button>
          </div>
          {CONTACT.messengerUrl && (
            <div className={box}>
              <Icon name="message" className="text-blue-bright" />
              <h3 className="!text-xl">{HOME.contact.messageTitle}</h3>
              <p className="flex-1 text-[15px] text-muted-strong">{CONTACT_PAGE.messengerNote}</p>
              <Button href={CONTACT.messengerUrl} variant="secondary" external>{CTA.messenger.label}</Button>
            </div>
          )}
          <div className={box}>
            <Icon name="pin" className="text-blue-bright" />
            <h3 className="!text-xl">{HOME.contact.visitTitle}</h3>
            <div className="flex-1 text-[15px]">
              {addressLines().map((l) => <p key={l}>{l}</p>)}
              <p className="mt-2 text-muted-strong">{CONTACT.venueNote}</p>
            </div>
            <Button href={directionsHref()} variant="secondary" external>{CONTACT_PAGE.directions}</Button>
          </div>
        </div>
        {CONTACT.emailConfirmed && (
          <p className="mt-6">{HOME.contact.emailPrefix}{" "}
            {CONTACT.inquiryRecipients.map((m, i) => <span key={m}>{i > 0 && " or "}<a href={`mailto:${m}`} className="break-all">{m}</a></span>)}
          </p>
        )}
      </div>
    </section>
  );
}
