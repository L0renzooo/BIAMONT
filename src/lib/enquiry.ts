/**
 * Enquiry model, validation and delivery.
 *
 * Everything the contact forms need apart from their markup lives here, so
 * connecting a backend later means changing `submitEnquiry` only.
 *
 * Delivery is not connected in this phase. `submitEnquiry` posts to
 * NEXT_PUBLIC_ENQUIRY_ENDPOINT once that variable is configured; until then
 * it reports `not-connected` and nothing leaves the browser.
 */

export const serviceOptions = [
  "Marketing Strategy",
  "Digital Marketing",
  "Advertising & Media",
  "Public Relations",
  "Multiple services",
  "Other / Not sure yet",
] as const;

export type ServiceOption = (typeof serviceOptions)[number];

export type EnquiryValues = {
  name: string;
  email: string;
  company: string;
  phone: string;
  service: ServiceOption | "";
  message: string;
};

export type EnquiryField = keyof EnquiryValues;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const emptyEnquiry: EnquiryValues = {
  name: "",
  email: "",
  company: "",
  phone: "",
  service: "",
  message: "",
};

/** Order in which fields appear, used to focus the first problem on submit. */
export const enquiryFieldOrder: EnquiryField[] = ["name", "email", "company", "phone", "service", "message"];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS = /^\+?[\d\s().-]+$/;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 4000;

export function validateField(field: EnquiryField, v: EnquiryValues): string | undefined {
  switch (field) {
    case "name":
      return v.name.trim() ? undefined : "Enter your full name.";
    case "email": {
      const email = v.email.trim();
      if (!email) return "Enter your email address.";
      return EMAIL_PATTERN.test(email) ? undefined : "Enter an email address in the format name@company.com.";
    }
    case "phone": {
      const phone = v.phone.trim();
      if (!phone) return undefined;
      const digits = phone.replace(/\D/g, "").length;
      return PHONE_CHARS.test(phone) && digits >= 7 && digits <= 15
        ? undefined
        : "Enter a valid phone number, including the country code.";
    }
    case "message": {
      const length = v.message.trim().length;
      if (!length) return "Tell us a little about your project.";
      if (length < MESSAGE_MIN) return `Add a few more details, at least ${MESSAGE_MIN} characters.`;
      return length > MESSAGE_MAX ? `Keep the message under ${MESSAGE_MAX} characters.` : undefined;
    }
    default:
      return undefined;
  }
}

export function validateEnquiry(v: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  for (const field of enquiryFieldOrder) {
    const error = validateField(field, v);
    if (error) errors[field] = error;
  }
  return errors;
}

/** What is sent to the endpoint: trimmed values, optional fields omitted when empty. */
export type EnquiryPayload = {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  service?: string;
  message: string;
  /** Which form the enquiry came from. */
  source: "contact-page" | "homepage";
};

export function toPayload(v: EnquiryValues, source: EnquiryPayload["source"]): EnquiryPayload {
  const optional = (s: string) => (s.trim() ? s.trim() : undefined);
  return {
    name: v.name.trim(),
    email: v.email.trim(),
    company: optional(v.company),
    phone: optional(v.phone),
    service: optional(v.service),
    message: v.message.trim(),
    source,
  };
}

export type SubmitResult =
  | { status: "sent" }
  | { status: "not-connected" }
  | { status: "failed"; message: string };

const ENDPOINT = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;

/**
 * Delivers an enquiry. Without a configured endpoint it never claims
 * success: it returns `not-connected` and makes no network request.
 */
export async function submitEnquiry(payload: EnquiryPayload): Promise<SubmitResult> {
  if (!ENDPOINT) return { status: "not-connected" };
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return { status: "failed", message: `The server responded with ${response.status}.` };
    return { status: "sent" };
  } catch {
    return { status: "failed", message: "The connection was interrupted." };
  }
}
