"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { requestTrial, type TrialFormState } from "@/app/trial/actions";

const inputClass =
  "w-full border border-input bg-background px-3 py-3 text-base text-foreground focus:border-ring focus:outline-none";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-14 w-full items-center justify-center bg-primary px-5 text-lg font-semibold text-primary-foreground disabled:opacity-50"
    >
      {pending ? "Sending…" : "Request a trial lesson"}
    </button>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-foreground">
        {label} {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

interface Option {
  value: string;
  label: string;
}

/**
 * The choices come from the cached page. `?class=<slug>` is read here, in the browser after the page loads, so the
 * page itself stays static (ISR) and the form is still in the HTML without JavaScript. After an error the fields
 * keep what was typed (state.values).
 */
export function TrialForm({ classes, ageGroups, demo }: { classes: Option[]; ageGroups: Option[]; demo: boolean }) {
  const [state, action] = useActionState(requestTrial, {} as TrialFormState);
  const v = state.values ?? {};
  const classSelect = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("class");
    const select = classSelect.current;
    // Only a slug that is in the list, and only while the visitor has not chosen anything
    if (select && requested && !select.value && classes.some((c) => c.value === requested)) select.value = requested;
  }, [classes]);

  return (
    // key: React resets an uncontrolled form after an action; a new key makes it read the returned values again.
    <form action={action} key={JSON.stringify(v)} className="space-y-5">
      <Field label="Name" hint="(student or parent)">
        <input name="name" required maxLength={40} autoComplete="name" defaultValue={v.name} className={inputClass} />
      </Field>
      {!demo && (
        <Field label="Phone or e-mail">
          <input name="contact" required maxLength={100} defaultValue={v.contact} className={inputClass} />
        </Field>
      )}
      <Field label="Class" hint="(optional)">
        <select ref={classSelect} name="class" defaultValue={v.class ?? ""} className={inputClass}>
          <option value="">Not sure yet</option>
          {classes.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Student's age group" hint="(optional)">
        <select name="age_group" defaultValue={v.age_group ?? ""} className={inputClass}>
          <option value="">Choose…</option>
          {ageGroups.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Preferred time" hint="(optional)">
        <input
          name="preferred_time"
          maxLength={100}
          placeholder="Weekdays after 5 pm"
          defaultValue={v.preferred_time}
          className={inputClass}
        />
      </Field>
      <Field label="Message" hint="(optional)">
        <textarea name="message" rows={4} maxLength={500} defaultValue={v.message} className={inputClass} />
      </Field>
      {/* Honeypot: off-screen and skipped by keyboard and screen readers. People leave it empty. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {/* Next to the button: after a submit the visitor is at the bottom of the form, not the top. */}
      {state.error && (
        <p role="alert" className="bg-destructive/10 px-3 py-3 text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
      <Submit />
    </form>
  );
}
