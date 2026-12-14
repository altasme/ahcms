import { useEffect, useRef, useState } from "react";
import { CONTACT, FORM, PLACEHOLDER } from "../../content/site";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { copyText } from "../../lib/clipboard";
import { telHref } from "../../lib/contactLinks";
import { track } from "../../lib/analytics";

export type HandoffData = { mailto: string | null; messengerText: string; messengerUrl: string | null; inquiryType?: string };

export function HandoffPanel({ data, onEdit, heading = FORM.handoff.heading, headingLevel = "h2", intro = FORM.handoff.text, focusHeading = true }: {
  data: HandoffData; onEdit?: () => void; heading?: string; headingLevel?: "h2" | "h3"; intro?: string; focusHeading?: boolean;
}) {
  const h = useRef<HTMLHeadingElement>(null);
  const [note, setNote] = useState<string>("");
  const [emailOpened, setEmailOpened] = useState(false);
  useEffect(() => { if (focusHeading) h.current?.focus(); }, [focusHeading]);
  const H = headingLevel;

  async function copyOnly() {
    const ok = await copyText(data.messengerText);
    setNote(ok ? FORM.handoff.copied : "");
  }
  async function messenger() {
    track("inquiry_handoff", { inquiryType: data.inquiryType, channel: "messenger" });
    const ok = await copyText(data.messengerText);
    setNote(ok ? FORM.handoff.copiedMessenger : "");
    if (data.messengerUrl) window.open(data.messengerUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="card p-6 sm:p-8" role="region" aria-labelledby="handoff-h">
      <H id="handoff-h" ref={h} tabIndex={-1} className="!text-2xl outline-none">{heading}</H>
      <p className="mt-3">{intro}</p>
      <div className="mt-6 grid gap-3">
        {data.mailto ? (
          <a className="btn btn-primary" href={data.mailto} onClick={() => { setEmailOpened(true); track("inquiry_handoff", { inquiryType: data.inquiryType, channel: "email" }); }}>
            <Icon name="mail" size={20} />{FORM.handoff.sendEmail}
          </a>
        ) : (
          <button type="button" className="btn btn-primary" disabled data-placeholder="PH-11">{PLACEHOLDER.phoneSoon}</button>
        )}
        {emailOpened && <p role="status" className="text-[15px]">{FORM.handoff.emailAfter}</p>}
        {data.messengerUrl && <button type="button" className="btn btn-secondary" onClick={messenger}><Icon name="message" size={20} />{FORM.handoff.copyMessenger}</button>}
        <button type="button" className="btn btn-secondary" onClick={copyOnly}><Icon name="copy" size={20} />{FORM.handoff.copy}</button>
        <p role="status" aria-live="polite" className="min-h-[1.5rem] text-[15px] font-semibold text-navy">{note}</p>
      </div>
      <label htmlFor="handoff-text" className="field-label mt-2">{FORM.handoff.textLabel}</label>
      <textarea id="handoff-text" readOnly rows={8} value={data.messengerText} className="field-input font-mono text-[14px]" onFocus={(e) => e.currentTarget.select()} />
      <p className="mt-4">{FORM.handoff.callPrefix} <a href={telHref()} className="font-semibold">{CONTACT.telephoneDisplay}</a></p>
      {onEdit && <button type="button" onClick={onEdit} className="link-arrow mt-2">{FORM.handoff.edit}</button>}
    </div>
  );
}
