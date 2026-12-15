import { Link } from "react-router-dom";
import { NAV, ORG, CONTACT } from "../../content/site";
import { getPrograms } from "../../content/getContent";
import { addressLines, altTelHref, directionsHref, telHref } from "../../lib/contactLinks";
import { CONTACT_PAGE } from "../../content/site";
import { Logo } from "../ui/Logo";
import { Icon } from "../ui/Icon";
import { AhaDisclaimer } from "../programs/AhaDisclaimer";

export function Footer() {
  const year = new Date().getFullYear();
  const link = "inline-flex min-h-[44px] items-center text-white no-underline hover:underline";
  return (
    <footer className="on-mat rubber">
      <div className="tape-rule" aria-hidden="true" />
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="inline-block bg-white p-2"><Logo height={64} /></div>
          <p className="mt-4 text-[15px] text-on-mat">{ORG.description}</p>
          {ORG.ahaStatus.confirmed && <p className="mt-3 text-[15px] text-white">{ORG.ahaStatus.line}</p>}
        </div>
        <div>
          <h2 className="!text-xl !text-white">{NAV.quickLinks}</h2>
          <ul className="mt-2">{NAV.links.map((l) => <li key={l.to}><Link to={l.to} className={link}>{l.label}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className="!text-xl !text-white">{NAV.programsHeading}</h2>
          <ul className="mt-2">{getPrograms().map((p) => <li key={p.id}><Link to={`/programs/${p.slug}`} className={link}>{p.acronym}: {p.title}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className="!text-xl !text-white">{NAV.contactHeading}</h2>
          <ul className="mt-2 text-[15px]">
            <li><a className={link} href={telHref()}>{CONTACT.telephoneDisplay}</a></li>
            {CONTACT.alternativeTelephone && <li><a className={link} href={altTelHref()}>{CONTACT.alternativeTelephone}</a></li>}
            {CONTACT.viberUrl && CONTACT.whatsappUrl && <li className="text-on-mat">{CONTACT_PAGE.viberWhatsapp}: <a className="inline-block py-2 font-semibold text-white" href={CONTACT.viberUrl}>Viber</a>{" · "}<a className="inline-block py-2 font-semibold text-white" href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
            {CONTACT.emailConfirmed && CONTACT.inquiryRecipients.map((m) => <li key={m}><a className={`${link} break-all`} href={`mailto:${m}`}>{m}</a></li>)}
            <li className="py-2 text-on-mat">{addressLines().map((l) => <span key={l} className="block">{l}</span>)}</li>
            <li><a className={link} href={directionsHref()} target="_blank" rel="noopener noreferrer">{CONTACT_PAGE.directions}</a></li>
            {CONTACT.facebookUrl && <li><a className={link} href={CONTACT.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a></li>}
            {CONTACT.regionalPages.length > 0 && <li><Link to="/contact#regions-h" className={link}>{CONTACT_PAGE.regionalTitle}</Link></li>}
          </ul>
        </div>
      </div>
      <div className="wrap"><AhaDisclaimer className="pb-6 text-[14px] text-on-mat" /></div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-2 py-5 text-[14px] text-on-mat sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>© {year} {ORG.name}. {NAV.rights}</p>
          {ORG.legalName && <p>{ORG.legalName}{ORG.registration ? `, ${ORG.registration}` : ""}</p>}
          <p className="flex flex-wrap gap-x-5">
            <Link to="/privacy-policy" className="inline-flex min-h-[44px] items-center text-white">{NAV.privacy}</Link>
            <a href={NAV.builtByUrl} className="credit-link inline-flex min-h-[44px] items-center gap-1.5 text-white" target="_blank" rel="noopener noreferrer"><span>{NAV.builtBy}</span><Icon name="arrow-up-right" size={16} className="credit-arrow" /></a>
          </p>
        </div>
      </div>
    </footer>
  );
}
