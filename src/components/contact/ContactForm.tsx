"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ActionButton } from "@/components/ui/Action";
import { Bowl } from "@/components/brand/Brand";
import { gsap, MQ } from "@/lib/gsap";
import { EMAIL_PATTERN, MESSAGE_MAX, MESSAGE_MIN, serviceOptions, type EnquiryField, type EnquiryValues } from "@/lib/enquiry";
import { useEnquiryForm } from "./useEnquiryForm";

/** Which required fields are currently valid; drives the brand mark beside the form. */
export type EnquiryProgress = { name: boolean; email: boolean; message: boolean };

const reduced = () => window.matchMedia(MQ.reduce).matches;

/**
 * Reveals and hides its content by height, so the form below moves
 * smoothly instead of jumping. The last message stays rendered while it
 * collapses.
 */
function Collapse({ show, children, className }: { show: boolean; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current!;
    const instant = first.current || reduced();
    first.current = false;
    gsap.to(el, {
      height: show ? "auto" : 0,
      autoAlpha: show ? 1 : 0,
      y: show ? 0 : -4,
      duration: instant ? 0 : show ? 0.5 : 0.35,
      ease: show ? "brand" : "swift",
      overwrite: true,
    });
  }, [show]);
  return (
    <div ref={ref} className={className} style={{ height: 0, visibility: "hidden", overflow: "hidden" }}>
      {children}
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  // Keep the last message while the error collapses away.
  const [text, setText] = useState(message);
  if (message && message !== text) setText(message);
  return (
    <Collapse show={Boolean(message)}>
      <p id={id} className="type-small flex items-start gap-2 pt-2.5 text-[#a2321f]">
        <span aria-hidden="true" className="mt-[0.55em] block h-[5px] w-[5px] shrink-0 rounded-full bg-current" />
        <span>{text}</span>
      </p>
    </Collapse>
  );
}

type FieldProps = {
  field: EnquiryField;
  label: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: (a11y: { id: string; "aria-invalid"?: true; "aria-describedby"?: string; "aria-required"?: true }) => ReactNode;
};

function Field({ field, label, optional, error, className, children }: FieldProps) {
  const uid = useId();
  const id = `${uid}-${field}`;
  const errorId = `${id}-error`;
  return (
    <div data-field className={`group/field ${className ?? ""}`}>
      <label
        htmlFor={id}
        className="type-small flex items-baseline justify-between gap-4 text-graphite transition-colors duration-300 group-focus-within/field:text-ink"
      >
        <span>{label}</span>
        {optional ? <span className="text-mist">Optional</span> : null}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
        "aria-required": optional ? undefined : true,
      })}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function ContactForm({ onProgress }: { onProgress?: (p: EnquiryProgress) => void }) {
  const uid = useId();
  const { formRef, values, update, blur, onSubmit, fieldError, errorCount, status, failure } =
    useEnquiryForm("contact-page");
  const statusRef = useRef<HTMLDivElement>(null);
  const [attempted, setAttempted] = useState(false);

  // Report which required fields are complete (valid, not merely touched).
  useEffect(() => {
    onProgress?.({
      name: values.name.trim().length > 0,
      email: EMAIL_PATTERN.test(values.email.trim()),
      message: values.message.trim().length >= MESSAGE_MIN,
    });
  }, [values.name, values.email, values.message, onProgress]);

  // Move focus to the outcome so it is announced and visible.
  useEffect(() => {
    if (status === "not-connected" || status === "sent" || status === "failed") {
      requestAnimationFrame(() => statusRef.current?.focus({ preventScroll: false }));
    }
  }, [status]);

  const text = (field: "name" | "email" | "company" | "phone") => ({
    name: field,
    value: values[field],
    onChange: (e: ChangeEvent<HTMLInputElement>) => update(field, e.target.value),
    onBlur: () => blur(field),
    className: "field-input",
  });

  const showSummary = attempted && errorCount > 0;
  const outcome = status === "not-connected" || status === "sent" || status === "failed";

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        setAttempted(true);
        onSubmit(e);
      }}
      aria-labelledby="contact-title"
      className="grid gap-x-8 gap-y-8 md:grid-cols-2 md:gap-y-9"
    >
      <Field field="name" label="Full name" error={fieldError("name")}>
        {(a11y) => <input {...a11y} {...text("name")} type="text" autoComplete="name" required />}
      </Field>
      <Field field="email" label="Email address" error={fieldError("email")}>
        {(a11y) => (
          <input {...a11y} {...text("email")} type="email" inputMode="email" autoComplete="email" spellCheck={false} required />
        )}
      </Field>
      <Field field="company" label="Company name" optional>
        {(a11y) => <input {...a11y} {...text("company")} type="text" autoComplete="organization" />}
      </Field>
      <Field field="phone" label="Phone number" optional error={fieldError("phone")}>
        {(a11y) => <input {...a11y} {...text("phone")} type="tel" inputMode="tel" autoComplete="tel" />}
      </Field>

      <Field field="service" label="Service of interest" optional className="md:col-span-2">
        {(a11y) => (
          <div className="relative">
            <select
              {...a11y}
              name="service"
              value={values.service}
              onChange={(e) => update("service", e.target.value as EnquiryValues["service"])}
              className={`field-input cursor-pointer pr-10 ${values.service ? "" : "text-graphite"}`}
            >
              <option value="">Choose a discipline</option>
              {serviceOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            {/* The mark's bowl, turned to point down, as the only cue. */}
            <Bowl
              aria-hidden="true"
              className="pointer-events-none absolute right-1 top-1/2 h-3 w-[6px] -translate-y-[10%] rotate-90 text-ink"
            />
          </div>
        )}
      </Field>

      <Field field="message" label="Tell us about your project" error={fieldError("message")} className="md:col-span-2">
        {(a11y) => (
          <textarea
            {...a11y}
            name="message"
            rows={5}
            maxLength={MESSAGE_MAX}
            value={values.message}
            onChange={(e) => update("message", e.target.value)}
            onBlur={() => blur("message")}
            placeholder="Your business, what you would like to achieve, and any timing we should know about."
            required
            className="field-input min-h-[8.5rem] resize-y leading-[1.5] placeholder:text-mist"
          />
        )}
      </Field>

      <div data-field className="md:col-span-2">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <ActionButton
            type="submit"
            disabled={status === "submitting"}
            aria-describedby={`${uid}-delivery`}
            className="sm:min-w-[12.5rem]"
          >
            {status === "submitting" ? "Sending…" : "Send enquiry"}
          </ActionButton>
          <p id={`${uid}-delivery`} className="type-small max-w-[19rem] text-graphite sm:text-right">
            Online delivery is not connected yet. This form checks your details but does not send them.
          </p>
        </div>

        <div aria-live="polite">
          <Collapse show={showSummary}>
            <p className="type-small pt-5 text-[#a2321f]">
              {errorCount === 1 ? "One field needs your attention." : `${errorCount} fields need your attention.`}
            </p>
          </Collapse>
        </div>

        <div ref={statusRef} tabIndex={-1} role="status" className="scroll-mt-32 focus:outline-none">
          <Collapse show={outcome}>
            <div className="mt-7 border-l-2 border-ink bg-white px-5 py-4 md:px-6 md:py-5">
              {status === "sent" ? (
                <p className="type-body font-medium text-ink">Thank you. Your enquiry has been sent.</p>
              ) : status === "failed" ? (
                <>
                  <p className="type-body font-medium text-ink">Your enquiry could not be sent.</p>
                  <p className="type-small mt-1 text-graphite">{failure} Please try again in a moment.</p>
                </>
              ) : (
                <>
                  <p className="type-body font-medium text-ink">Your enquiry has not been sent.</p>
                  <p className="type-small mt-1 max-w-[34rem] text-graphite">
                    Everything is filled in correctly, but online delivery for this form has not been connected
                    yet. Nothing has left this page, and your details are still in the form.
                  </p>
                </>
              )}
            </div>
          </Collapse>
        </div>
      </div>
    </form>
  );
}
