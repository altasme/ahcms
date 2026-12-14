import { CONTACT, ORG } from "../../content/site";
import { telHref } from "../../lib/contactLinks";
import { Icon } from "../ui/Icon";

// Quiet top strip: the three ways to reach the office, always visible on desktop.
export function UtilityBar() {
  const a = CONTACT.address;
  return (
    <div className="on-mat hidden bg-mat-deep text-[14px] lg:block">
      <div className="wrap flex h-10 items-center justify-between">
        <p className="flex items-center gap-2 text-on-mat"><Icon name="pin" size={16} />{ORG.name}, {a.locality}, {a.region}</p>
        <ul className="flex items-center gap-6 font-semibold">
          <li><a href={telHref()} className="inline-flex min-h-[40px] items-center gap-2 no-underline hover:underline"><Icon name="phone" size={16} />{CONTACT.telephoneDisplay}</a></li>
          {CONTACT.facebookUrl && <li><a href={CONTACT.facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center no-underline hover:underline">Facebook</a></li>}
        </ul>
      </div>
    </div>
  );
}
