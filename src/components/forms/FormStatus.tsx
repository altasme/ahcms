import { useEffect, useRef, useState } from "react";
import { CONTACT, FORM } from "../../content/site";
import { Icon } from "../ui/Icon";
import { HandoffPanel, type HandoffData } from "./HandoffPanel";

// Phase 2A success and error layouts. Rendered in preview only in Phase 1.
export function SuccessPanel({ preview, refCode, onAgain, handoff }: { preview?: boolean; refCode: string; onAgain: () => void; handoff?: HandoffData }) {
  const h = useRef<HTMLHeadingElement>(null);
  const [showError, setShowError] = useState(false);
  useEffect(() => { h.current?.focus(); }, []);
  return (
    <div className="grid gap-6">
      <div className="card p-6 sm:p-8" role="status">
        <h2 ref={h} tabIndex={-1} className="!text-2xl outline-none">{preview ? FORM.preview.heading : FORM.success.heading}</h2>
        <p className="mt-3">{FORM.success.body}</p>
        <p className="mt-3 font-semibold text-navy">{FORM.success.reference} {refCode}</p>
        <p className="mt-2">{FORM.success.urgent} {CONTACT.telephoneDisplay}.</p>
        <button type="button" className="btn btn-secondary mt-6" onClick={onAgain}>{FORM.success.again}</button>
      </div>
      {preview && handoff && (
        <div>
          {!showError ? (
            <button type="button" className="link-arrow" onClick={() => setShowError(true)}>{FORM.failure.previewShow}</button>
          ) : (
            <ErrorState handoff={handoff} label={FORM.failure.previewLabel} />
          )}
        </div>
      )}
    </div>
  );
}

export function ErrorState({ handoff, label }: { handoff: HandoffData; label?: string }) {
  return (
    <div>
      {label && <p className="label-caps mb-2 text-mat">{label}</p>}
      <p role="alert" className="field-error mb-4 !text-base"><Icon name="alert" size={20} className="mt-1 shrink-0" /><span>{FORM.failure.alert}</span></p>
      <HandoffPanel data={handoff} headingLevel="h3" heading={FORM.handoff.heading} focusHeading={false} />
    </div>
  );
}
