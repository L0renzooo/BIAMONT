"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import {
  emptyEnquiry,
  enquiryFieldOrder,
  submitEnquiry,
  toPayload,
  validateEnquiry,
  validateField,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryPayload,
  type EnquiryValues,
} from "@/lib/enquiry";

export type FormStatus = "idle" | "submitting" | "not-connected" | "sent" | "failed";

/**
 * Form state for an enquiry: values, per-field errors (shown once a field
 * has been left or a submit was attempted), and the delivery status.
 * Rendering is left entirely to the component using it.
 */
export function useEnquiryForm(source: EnquiryPayload["source"]) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<EnquiryValues>(emptyEnquiry);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [touched, setTouched] = useState<Partial<Record<EnquiryField, boolean>>>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [failure, setFailure] = useState<string | null>(null);

  const setError = (field: EnquiryField, next: EnquiryValues) =>
    setErrors((prev) => ({ ...prev, [field]: validateField(field, next) }));

  const update = useCallback(
    <K extends EnquiryField>(field: K, value: EnquiryValues[K]) => {
      const next = { ...values, [field]: value };
      setValues(next);
      // Once a field has been left (or a submit attempted), re-check it as
      // the visitor types so a message disappears as soon as it is resolved.
      if (touched[field]) setError(field, next);
      setStatus((s) => (s === "submitting" ? s : "idle"));
    },
    [touched, values],
  );

  const blur = useCallback(
    (field: EnquiryField) => {
      // Tabbing through an empty field is not a mistake yet; empty required
      // fields are reported on submit.
      if (!values[field].trim() && !touched[field]) return;
      setTouched((prev) => ({ ...prev, [field]: true }));
      setError(field, values);
    },
    [values, touched],
  );

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const found = validateEnquiry(values);
    setErrors(found);
    setTouched(Object.fromEntries(enquiryFieldOrder.map((f) => [f, true])));
    const first = enquiryFieldOrder.find((f) => found[f]);
    if (first) {
      setStatus("idle");
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    setFailure(null);
    const result = await submitEnquiry(toPayload(values, source));
    if (result.status === "sent") {
      setStatus("sent");
      setValues(emptyEnquiry);
      setTouched({});
    } else if (result.status === "failed") {
      setFailure(result.message);
      setStatus("failed");
    } else {
      // Keep everything the visitor typed: nothing was delivered.
      setStatus("not-connected");
    }
  };

  const fieldError = (field: EnquiryField) => (touched[field] ? errors[field] : undefined);
  const errorCount = enquiryFieldOrder.filter((f) => fieldError(f)).length;

  return { formRef, values, update, blur, onSubmit, fieldError, errorCount, status, failure };
}
