"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BASE_PATH } from "@/lib/base-path";
import { countInquiriesToday, createInquiry, getCategories, getClasses } from "@/lib/onttle";
import { DEMO_MODE } from "@/lib/site";
import { todayInSeoul } from "@/lib/today";

export interface TrialFormState {
  error?: string;
  /** What the visitor typed, sent back so the form keeps it after an error. Never logged. */
  values?: Record<string, string>;
}

const FIELDS = ["name", "contact", "age_group", "class", "preferred_time", "message"] as const;
const DEFAULT_DAILY_LIMIT = 30;

function dailyLimit() {
  const n = Number(process.env.INQUIRY_DAILY_LIMIT);
  return Number.isInteger(n) && n >= 0 ? n : DEFAULT_DAILY_LIMIT;
}

async function done(): Promise<never> {
  // With JavaScript the form is sent by fetch (it carries a Next-Action header) and Next adds the basePath to the
  // redirect. Without JavaScript the browser posts the form itself and the Location header is written as given, so
  // the basePath has to be added here or the visitor lands on a 404 (found in the event-rsvp example).
  const viaFetch = (await headers()).has("next-action");
  redirect(`${viaFetch ? "" : BASE_PATH}/trial/done`);
}

/** Saves a trial lesson request. Everything the browser sent is checked again here. */
export async function requestTrial(_: TrialFormState, form: FormData): Promise<TrialFormState> {
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const values = Object.fromEntries(FIELDS.map((name) => [name, field(name)]));
  const fail = (error: string): TrialFormState => ({ error, values });

  // 1. Honeypot: a field people cannot see. A bot that fills it gets the same confirmation and no row.
  if (field("website")) await done();

  // 2. Text fields. Limits match the columns' maxText in Onttle.
  const { name, message } = values;
  const contact = DEMO_MODE ? "" : values.contact;
  const preferredTime = values.preferred_time;
  if (!name || name.length > 40) return fail("Enter a name (up to 40 characters).");
  if (!DEMO_MODE && (!contact || contact.length > 100)) return fail("Enter a phone number or e-mail (up to 100 characters).");
  if (preferredTime.length > 100) return fail("Keep the preferred time under 100 characters.");
  if (message.length > 500) return fail("Keep the message under 500 characters.");

  // 3. The class and the age group must be ids that exist right now, not whatever the browser sent.
  const [classes, categories] = await Promise.all([getClasses(), getCategories()]);
  if (!classes || !categories) return fail("We couldn't save your request. Please try again in a moment.");
  const cls = values.class ? classes.find((c) => c.slug === values.class) : undefined;
  if (values.class && !cls) return fail("That class is no longer listed. Please choose another one.");
  const ageGroup = values.age_group ? categories.ageGroups.find((a) => a.id === values.age_group) : undefined;
  if (values.age_group && !ageGroup) return fail("Please choose an age group from the list.");
  const statusNew = categories.inquiryStatuses.find((s) => s.name === "New");
  if (!statusNew) return fail("We couldn't save your request. Please try again in a moment.");

  // 4. Daily cap: a cost guard, not an exact limit (two requests at the same moment can both pass it).
  const today = await countInquiriesToday(todayInSeoul().date);
  if (today === null) return fail("We couldn't save your request. Please try again in a moment.");
  if (today >= dailyLimit()) return fail("Requests are closed for today. Please try again tomorrow or call us.");

  // 5. Save, with status "New". Only success or failure comes back: the row is not read or logged.
  const saved = await createInquiry({
    name,
    contact: contact || undefined,
    ageGroupId: ageGroup?.id,
    classId: cls?.id,
    preferredTime: preferredTime || undefined,
    message: message || undefined,
    statusId: statusNew.id,
  });
  if (!saved) return fail("We couldn't save your request. Please try again in a moment.");

  // 6. The confirmation page shows nothing of what was typed.
  return done();
}
