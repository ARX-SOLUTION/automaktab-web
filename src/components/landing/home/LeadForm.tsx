"use client";

import { useRef, useState, type FormEvent } from "react";
import type { LandingContent } from "@/content/uz";
import { buildDemoUrl, track } from "@/lib/analytics";
import { isLeadValidationRejected } from "@/lib/lead-receipt";

const EMPTY = {
  name: "",
  phone: "",
  school: "",
  consent: false,
  /** Honeypot: people never see it, so a filled one marks a bot. */
  company_website: "",
};

type FieldName = "name" | "phone" | "school";

const INPUTS = {
  name: { autoComplete: "name" },
  phone: { type: "tel", inputMode: "tel", autoComplete: "tel" },
  school: { autoComplete: "organization" },
} as const;

/** Asks for three things and a permission to call; the answer comes from the server's receipt, never assumed. */
export default function LeadForm({ content }: { content: LandingContent["pricing"]["form"] }) {
  const form = useRef<HTMLFormElement>(null);
  const isSending = useRef(false);
  const hasStarted = useRef(false);
  const [data, setData] = useState(EMPTY);
  const [hasTried, setHasTried] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [failure, setFailure] = useState("");

  function validate() {
    const errors: Partial<Record<FieldName | "consent", string>> = {};
    if (!data.name.trim()) errors.name = content.fields.name.error;
    if (data.phone.replace(/\D/g, "").length < 9) errors.phone = content.fields.phone.error;
    if (!data.school.trim()) errors.school = content.fields.school.error;
    if (!data.consent) errors.consent = content.fields.consent.error;
    return errors;
  }

  const errors = hasTried ? validate() : {};

  function start() {
    if (hasStarted.current) return;
    hasStarted.current = true;
    track("form_start");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSending.current || isSent) return;
    setHasTried(true);
    setFailure("");

    const missing = Object.keys(validate());
    if (missing.length) {
      track("form_error", { fields: missing });
      window.setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 50);
      return;
    }

    isSending.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/lead", {
        signal: AbortSignal.timeout(12000),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, page_url: window.location.href, submitted_at: new Date().toISOString() }),
      });
      const receipt = await response.json();
      if (isLeadValidationRejected(response.status, receipt)) {
        setFailure(content.validationRejected);
        return;
      }
      if (!response.ok || receipt.ok !== true) throw new Error("Submission failed");
      track("form_submit_success");
      setIsSent(true);
    } catch {
      setFailure(content.networkError);
    } finally {
      isSending.current = false;
      setIsSubmitting(false);
    }
  }

  function reset() {
    setData(EMPTY);
    setHasTried(false);
    setIsSent(false);
    hasStarted.current = false;
  }

  if (isSent) {
    return (
      <div className="done" role="status" aria-live="polite">
        <p><b>{content.success.title}</b> {content.success.message}</p>
        <div className="done-next">
          <a
            className="btn btn-ink"
            href={buildDemoUrl("pricing_form_success")}
            onClick={() => track("cta_demo_click", { location: "form_success" })}
          >
            {content.success.demoCta}
          </a>
          <button className="btn btn-line" type="button" onClick={reset}>{content.success.resetButton}</button>
        </div>
      </div>
    );
  }

  return (
    <form ref={form} className="form" onSubmit={submit} onFocus={start} noValidate>
      {(["name", "phone", "school"] as const).map((name) => {
        const field = content.fields[name];
        return (
          <div className="field" key={name}>
            <label htmlFor={`lead-${name}`}>{field.label}</label>
            <input
              {...INPUTS[name]}
              id={`lead-${name}`}
              name={name}
              value={data[name]}
              placeholder={"placeholder" in field ? field.placeholder : undefined}
              onChange={(event) => setData({ ...data, [name]: event.target.value })}
              required
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `lead-${name}-error` : undefined}
            />
            {errors[name] && <p className="field-error" id={`lead-${name}-error`}>{errors[name]}</p>}
          </div>
        );
      })}

      <div className="trap" aria-hidden="true">
        <label htmlFor="company_website">Website</label>
        <input
          id="company_website"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          value={data.company_website}
          onChange={(event) => setData({ ...data, company_website: event.target.value })}
        />
      </div>

      <div className="form-end">
        <div>
          <label className="consent">
            <input
              type="checkbox"
              name="consent"
              checked={data.consent}
              onChange={(event) => setData({ ...data, consent: event.target.checked })}
              required
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "lead-consent-error" : undefined}
            />
            <span>{content.fields.consent.label}</span>
          </label>
          {errors.consent && <p className="field-error" id="lead-consent-error">{errors.consent}</p>}
        </div>
        <button className="btn btn-line" type="submit" disabled={isSubmitting}>
          {isSubmitting ? content.submitting : content.submit}
        </button>
      </div>
      {failure && <p className="form-failure" role="alert">{failure}</p>}
    </form>
  );
}
