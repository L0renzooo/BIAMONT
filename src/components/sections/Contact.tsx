"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { ActionButton } from "@/components/ui/Action";
import { company, services } from "@/lib/site";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";
import { EMAIL_PATTERN, submitEnquiry, toPayload, type ServiceOption } from "@/lib/enquiry";

type Values = { name: string; email: string; company: string; message: string; interests: string[] };
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMPTY: Values = { name: "", email: "", company: "", message: "", interests: [] };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Enter your name.";
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(v.email.trim())) e.email = "Enter an email address in the format name@company.com.";
  if (v.message.trim().length < 20) e.message = "Tell us a little more, at least 20 characters.";
  return e;
}

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<"idle" | "not-sent" | "sent">("idle");

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setStatus("idle");
    if (attempted) setErrors(validate(next));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    const found = validate(values);
    setErrors(found);
    const firstInvalid = (["name", "email", "message"] as const).find((k) => found[k]);
    if (firstInvalid) {
      setStatus("idle");
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    // Delivery goes through the shared enquiry module (src/lib/enquiry.ts).
    // Until an endpoint is configured it reports "not-connected" and this
    // form says so; it never claims a send.
    const chosen = services.filter((s) => values.interests.includes(s.id));
    const service: ServiceOption | "" =
      chosen.length > 1 ? "Multiple services" : ((chosen[0]?.title as ServiceOption | undefined) ?? "");
    const result = await submitEnquiry(toPayload({ ...values, phone: "", service }, "homepage"));
    if (result.status === "sent") setValues(EMPTY);
    setStatus(result.status === "sent" ? "sent" : "not-sent");
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = root.current!.querySelector<HTMLElement>("[data-contact-title]")!;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.3,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });
        gsap.from("[data-field]", {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.2,
          stagger: 0.06,
          ease: "swift",
          scrollTrigger: { trigger: formRef.current, start: "top 85%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const field = (name: "name" | "email" | "company", label: string, opts: { type?: string; auto?: string; optional?: boolean }) => {
    const id = `${uid}-${name}`;
    const error = name !== "company" ? errors[name] : undefined;
    return (
      <div data-field className="field">
        <label htmlFor={id} className="type-small flex justify-between text-graphite">
          <span>{label}</span>
          {opts.optional ? <span className="text-mist">Optional</span> : null}
        </label>
        <input
          id={id}
          name={name}
          type={opts.type ?? "text"}
          autoComplete={opts.auto}
          value={values[name]}
          onChange={(e) => set(name, e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          required={!opts.optional}
          className="field-input"
        />
        {error ? (
          <p id={`${id}-error`} className="type-small mt-2 text-[#a2321f]">
            {error}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <section id="contact" ref={root} aria-labelledby="contact-title" className="section-y relative bg-white">
      <div className="wrap grid-12 gap-y-14">
        <div className="col-span-12 flex flex-col lg:col-[1/span_6]">
          <h2 id="contact-title" data-contact-title className="type-h2 max-w-[11ch]">
            Let&rsquo;s talk about what&rsquo;s next.
          </h2>
          <p className="type-lead mt-8 max-w-[30rem] text-graphite md:mt-10">
            Tell us about your business and what you are working towards. A short note is enough to start a
            conversation.
          </p>

          <div className="type-small mt-12 grid max-w-[30rem] grid-cols-[7rem_1fr] gap-4 border-t border-line pt-5 md:grid-cols-[8.5rem_1fr] lg:mt-auto">
            <p className="text-graphite">Office</p>
            <address className="not-italic text-ink">
              {company.address.lines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
          </div>
        </div>

        <form
          ref={formRef}
          noValidate
          onSubmit={onSubmit}
          aria-describedby={`${uid}-delivery`}
          className="col-span-12 grid gap-x-8 gap-y-9 md:grid-cols-2 lg:col-[8/span_5] lg:pt-4"
        >
          {field("name", "Name", { auto: "name" })}
          {field("email", "Email", { type: "email", auto: "email" })}
          <div className="md:col-span-2">{field("company", "Company", { auto: "organization", optional: true })}</div>

          <fieldset data-field className="md:col-span-2">
            <legend className="type-small flex w-full justify-between text-graphite">
              <span>What would you like to discuss?</span>
              <span className="text-mist">Optional</span>
            </legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {services.map((s) => {
                const checked = values.interests.includes(s.id);
                return (
                  <label key={s.id} className="toggle">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() =>
                        set(
                          "interests",
                          checked ? values.interests.filter((i) => i !== s.id) : [...values.interests, s.id],
                        )
                      }
                    />
                    <span>{s.title}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div data-field className="field md:col-span-2">
            <label htmlFor={`${uid}-message`} className="type-small text-graphite">
              Message
            </label>
            <textarea
              id={`${uid}-message`}
              name="message"
              rows={4}
              value={values.message}
              onChange={(e) => set("message", e.target.value)}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? `${uid}-message-error` : undefined}
              required
              className="field-input resize-y"
            />
            {errors.message ? (
              <p id={`${uid}-message-error`} className="type-small mt-2 text-[#a2321f]">
                {errors.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-5 md:col-span-2 md:flex-row md:items-center md:justify-between">
            <ActionButton type="submit">Send enquiry</ActionButton>
            <p id={`${uid}-delivery`} className="type-small max-w-[18rem] text-graphite">
              Online delivery is not connected yet. This form checks your details but does not send them.
            </p>
          </div>

          <div
            ref={statusRef}
            tabIndex={-1}
            role="status"
            className="md:col-span-2 focus:outline-none"
          >
            {status === "not-sent" ? (
              <div className="border-l-2 border-ink bg-paper px-5 py-4">
                <p className="type-body font-medium text-ink">Your enquiry has not been sent.</p>
                <p className="type-small mt-1 text-graphite">
                  Everything is filled in correctly, but message delivery will only be connected in a later phase of
                  this website. Nothing has left this page.
                </p>
              </div>
            ) : status === "sent" ? (
              <div className="border-l-2 border-ink bg-paper px-5 py-4">
                <p className="type-body font-medium text-ink">Thank you. Your enquiry has been sent.</p>
              </div>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
}
