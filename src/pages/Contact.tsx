import { CONTACT, CONTACT_PAGE, PLACEHOLDER, SEO } from "../content/site";
import { FORMS_MODE } from "../forms/config";
import { Seo } from "../lib/seo";
import { CTA } from "../lib/cta";
import { addressLines, altTelHref, directionsHref } from "../lib/contactLinks";
import { PageHero } from "../components/sections/PageHero";
import { InquiryForm } from "../components/forms/InquiryForm";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { MonitorPanel } from "../components/motion/MonitorPanel";

function Direct() {
  return (
    <div className="grid gap-3">
      <h2 className="!text-2xl">{CONTACT_PAGE.directTitle}</h2>
      <Button href={CTA.call.href()} variant="secondary"><Icon name="phone" size={20} />{CTA.call.label}: {CONTACT.telephoneDisplay}</Button>
            {CONTACT.messengerUrl && (
        <>
          <Button href={CONTACT.messengerUrl} variant="secondary" external><Icon name="message" size={20} />{CTA.messenger.label}</Button>
          <p className="text-[15px] text-muted-strong">{CONTACT_PAGE.messengerNote}</p>
        </>
      )}
      {CONTACT.viberUrl && CONTACT.whatsappUrl && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button href={CONTACT.viberUrl} variant="secondary"><Icon name="message" size={20} />{CTA.viber.label}</Button>
            <Button href={CONTACT.whatsappUrl} variant="secondary" external><Icon name="message" size={20} />{CTA.whatsapp.label}</Button>
          </div>
          {CONTACT.alternativeTelephone && <p className="text-[15px] text-muted-strong">{CONTACT_PAGE.viberWhatsapp}: {CONTACT.alternativeTelephone}</p>}
        </>
      )}
      {CONTACT.emailConfirmed
        ? <Button href={CTA.email.href()} variant="secondary"><Icon name="mail" size={20} />{CTA.email.label}</Button>
        : <button type="button" disabled data-placeholder="PH-11" className="btn btn-secondary">{PLACEHOLDER.phoneSoon}</button>}
      {CONTACT.alternativeEmail && CONTACT.emailConfirmed && <p className="text-[15px]">{CONTACT_PAGE.altEmail}: <a href={`mailto:${CONTACT.alternativeEmail}`} className="inline-block break-all py-2">{CONTACT.alternativeEmail}</a></p>}
      <div className="mt-4 text-[15px]">
        <p className="font-semibold text-navy">{CONTACT_PAGE.officeLabel}</p>
        {addressLines().map((l) => <p key={l}>{l}</p>)}
        <p className="mt-2 text-muted-strong">{CONTACT.venueNote}</p>
        <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="link-arrow">{CONTACT_PAGE.directions}</a>
        {CONTACT.hours && <p className="mt-2">{CONTACT.hours}</p>}
      </div>
    </div>
  );
}

export function Component() {
  const s = SEO.routes["/contact"];
  return (
    <>
      <Seo title={s.title} description={s.description} path="/contact" />
      <PageHero title={CONTACT_PAGE.title} text={CONTACT_PAGE.text} />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="order-1 lg:order-2 lg:col-span-5"><div className="lg:sticky lg:top-28"><Direct /><MonitorPanel className="mt-10 hidden aspect-[16/9] w-full lg:block" /></div></div>
          <div id="inquiry-wrap" className="order-2 lg:order-1 lg:col-span-7">
            <InquiryForm />
          </div>
        </div>
      </section>
      {CONTACT.regionalPages.length > 0 && (
        <section className="section bg-floor" aria-labelledby="regions-h">
          <div className="wrap">
            <h2 id="regions-h" data-reveal="up">{CONTACT_PAGE.regionalTitle}</h2>
            <p data-reveal="up" className="mt-4 max-w-2xl text-ink-soft">{CONTACT_PAGE.regionalText}</p>
            <ul data-reveal-stagger className="ruled mt-8 grid border-y-2 border-mat sm:grid-cols-2 lg:grid-cols-5 sm:divide-x-2 sm:divide-line">
              {CONTACT.regionalPages.map((r) => (
                <li key={r.name} data-reveal="up" className="border-b border-line last:border-b-0 sm:border-b-0">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="lift group flex min-h-[96px] flex-col justify-center gap-1 px-1 py-5 no-underline sm:px-6">
                    <span className="display text-3xl text-mat">{r.name}</span>
                    <span className="link-arrow text-[15px] text-mat">{CONTACT_PAGE.regionalLink}<span className="sr-only"> {r.name}</span><Icon name="arrow" size={18} /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <span hidden data-forms-mode={FORMS_MODE} />
    </>
  );
}
