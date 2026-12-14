import { forwardRef } from "react";
import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { FORM } from "../../content/site";
import { Icon } from "../ui/Icon";

type Base = { id: string; label: string; required?: boolean; help?: string; error?: string };

function Wrap({ id, label, required, help, error, children }: Base & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <><span aria-hidden="true"> *</span><span className="sr-only"> ({FORM.required})</span></>}
      </label>
      {children}
      {help && <p id={`${id}-help`} className="field-help">{help}</p>}
      {error && <p id={`${id}-err`} className="field-error"><Icon name="alert" size={18} className="mt-0.5 shrink-0" /><span>{error}</span></p>}
    </div>
  );
}
const describe = (id: string, help?: string, error?: string) => [help && `${id}-help`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;

export const Field = forwardRef<HTMLInputElement, Base & InputHTMLAttributes<HTMLInputElement>>(function Field({ id, label, required, help, error, ...rest }, ref) {
  return (
    <Wrap {...{ id, label, required, help, error }}>
      <input ref={ref} id={id} className="field-input" aria-required={required} aria-invalid={!!error} aria-describedby={describe(id, help, error)} {...rest} />
    </Wrap>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, Base & SelectHTMLAttributes<HTMLSelectElement>>(function SelectField({ id, label, required, help, error, children, ...rest }, ref) {
  return (
    <Wrap {...{ id, label, required, help, error }}>
      <select ref={ref} id={id} className="field-input" aria-required={required} aria-invalid={!!error} aria-describedby={describe(id, help, error)} {...rest}>{children}</select>
    </Wrap>
  );
});

export const TextAreaField = forwardRef<HTMLTextAreaElement, Base & TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextAreaField({ id, label, required, help, error, ...rest }, ref) {
  return (
    <Wrap {...{ id, label, required, help, error }}>
      <textarea ref={ref} id={id} rows={5} className="field-input" aria-required={required} aria-invalid={!!error} aria-describedby={describe(id, help, error)} {...rest} />
    </Wrap>
  );
});
