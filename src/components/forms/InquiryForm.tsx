import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CONTACT_PAGE, FORM } from "../../content/site";
import { inquirySchema, type InquiryInput } from "../../forms/schema";
import { INQUIRY_TYPES, inquiryLabel, isInquiryType } from "../../forms/options";
import { submitInquiry, type SubmitResult } from "../../forms/submit";
import { FORMS_MODE } from "../../forms/config";
import { Field, SelectField, TextAreaField } from "./Field";
import { HandoffPanel } from "./HandoffPanel";
import { SuccessPanel } from "./FormStatus";
import { PreviewBanner } from "./PreviewBanner";
import { Icon } from "../ui/Icon";
import { track } from "../../lib/analytics";

type FormValues = InquiryInput;
const ORDER: (keyof FormValues)[] = ["inquiryType", "fullName", "email", "phone", "organization", "participants", "preferredDate", "message", "consent"];

export function InquiryForm() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const summary = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [sending, setSending] = useState(false);

  const { register, handleSubmit, setValue, watch, getValues, formState: { errors, isSubmitted } } = useForm<FormValues>({
    resolver: zodResolver(inquirySchema),
    mode: "onBlur",
    defaultValues: {
      inquiryType: "" as never, fullName: "", email: "", phone: "", organization: "", preferredDate: "", participants: "", message: "",
      consent: false as never, company_website: "",
      meta: { formVersion: "1", sourcePath: pathname, startedAt: 0 },
    },
  });

  const type = params.get("type");
  useEffect(() => { if (isInquiryType(type)) setValue("inquiryType", type); }, [type, setValue]);
  useEffect(() => { if (typeof window !== "undefined" && window.location.hash === "#inquiry") heading.current?.focus(); }, []);

  const startedRef = useRef(false);
  const onFocusCapture = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setValue("meta.startedAt", Date.now());
  };

  const inquiryType = watch("inquiryType");
  const institutional = inquiryType === "institutional";
  const errList = ORDER.filter((k) => errors[k]);

  const onValid = async (data: FormValues) => {
    setSending(true);
    const r = await submitInquiry({ ...data, meta: { ...data.meta, sourcePath: pathname } });
    setSending(false);
    if (r.kind === "handoff") track("inquiry_prepared", { inquiryType: data.inquiryType });
    if (r.kind !== "error") setResult(r);
  };
  const onInvalid = () => setTimeout(() => summary.current?.focus(), 0);

  const e = (k: keyof FormValues) => (errors[k]?.message as string | undefined);

  if (result?.kind === "handoff") {
    return <HandoffPanel data={{ ...result, inquiryType: getValues("inquiryType") }} onEdit={() => setResult(null)} />;
  }
  if (result?.kind === "preview") {
    const d = getValues();
    return (
      <>
        <PreviewBanner />
        <SuccessPanel preview refCode="AHM-000000-PREV" onAgain={() => setResult(null)}
          handoff={{ mailto: null, messengerText: `${inquiryLabel(d.inquiryType)}: ${d.fullName}`, messengerUrl: null }} />
      </>
    );
  }

  const org = (
    <>
      <Field id="organization" label={FORM.labels.organization} autoComplete="organization" help={institutional ? FORM.helpers.institutionalGroup : undefined} error={e("organization")} {...register("organization")} />
      <Field id="participants" label={FORM.labels.participants} type="number" inputMode="numeric" min={1} max={500} error={e("participants")} {...register("participants")} />
    </>
  );

  return (
    <div onFocusCapture={onFocusCapture}>
      {FORMS_MODE === "preview" && <PreviewBanner />}
      <h2 id="inquiry-h" ref={heading} tabIndex={-1} className="!text-2xl outline-none">{CONTACT_PAGE.formTitle}</h2>
      <form noValidate onSubmit={handleSubmit(onValid, onInvalid)} className="mt-6 grid gap-5" aria-labelledby="inquiry-h">
        {isSubmitted && errList.length > 0 && (
          <div ref={summary} tabIndex={-1} role="alert" className="rounded border-2 border-red bg-white p-4 outline-none">
            <p className="flex items-center gap-2 font-semibold text-red"><Icon name="alert" size={20} />{FORM.errorSummary}</p>
            <ul className="mt-2 list-disc pl-6">
              {errList.map((k) => <li key={k}><a href={`#${k}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(k)?.focus(); }}>{e(k)}</a></li>)}
            </ul>
          </div>
        )}
        <SelectField id="inquiryType" label={FORM.labels.inquiryType} required error={e("inquiryType")} {...register("inquiryType")}>
          <option value="">{FORM.choose}</option>
          {INQUIRY_TYPES.map((t) => <option key={t} value={t}>{inquiryLabel(t)}</option>)}
        </SelectField>
        {institutional && org}
        <Field id="fullName" label={FORM.labels.fullName} required autoComplete="name" error={e("fullName")} {...register("fullName")} />
        <Field id="email" label={FORM.labels.email} required type="email" autoComplete="email" error={e("email")} {...register("email")} />
        <Field id="phone" label={FORM.labels.phone} required type="tel" autoComplete="tel" help={FORM.helpers.phone} error={e("phone")} {...register("phone")} />
        {!institutional && org}
        <Field id="preferredDate" label={FORM.labels.preferredDate} type="date" help={FORM.helpers.preferredDate} error={e("preferredDate")} {...register("preferredDate")} />
        <TextAreaField id="message" label={FORM.labels.message} required help={FORM.helpers.message} error={e("message")} {...register("message")} />

        <div className="sr-only-field" aria-hidden="true">
          <label htmlFor="company_website">Company website</label>
          <input id="company_website" type="text" tabIndex={-1} autoComplete="off" {...register("company_website")} />
        </div>

        <div className="grid gap-3">
          <p className="text-[15px] text-muted-strong">{FORM.privacyNotice} <Link to="/privacy-policy">{FORM.consentLink}</Link>.</p>
          <div>
            <label className="flex items-start gap-3">
              <input type="checkbox" id="consent" className="mt-1 h-6 w-6 shrink-0 accent-[#1769AA]" aria-required="true" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-err" : undefined} {...register("consent")} />
              <span>{FORM.consent} <Link to="/privacy-policy">{FORM.consentLink}</Link>. <span aria-hidden="true">*</span><span className="sr-only">({FORM.required})</span></span>
            </label>
            {e("consent") && <p id="consent-err" className="field-error"><Icon name="alert" size={18} className="mt-0.5 shrink-0" />{e("consent")}</p>}
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={sending}>{FORM.submit[FORMS_MODE]}</button>
          {FORMS_MODE === "handoff" && <p className="mt-3 text-[15px] text-muted-strong">{FORM.handoffNext}</p>}
        </div>
      </form>
    </div>
  );
}
