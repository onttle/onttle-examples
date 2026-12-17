import type { Metadata } from "next";
import { SectionError } from "@/components/section-error";
import { TrialForm } from "@/components/trial-form";
import { getCategories, getClasses, getVariables } from "@/lib/onttle";
import { DEMO_MODE } from "@/lib/site";

// The choices (classes, age groups) are cached like the other pages; the submit is a Server Action and never cached.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book a trial lesson",
  description: "Request a trial lesson. The academy gets back to you to set a time.",
};

export default async function TrialPage() {
  const [classes, categories, vars] = await Promise.all([getClasses(), getCategories(), getVariables()]);
  return (
    <div className="pt-8">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Book a trial lesson</h1>
      {vars?.trial_lesson_note && <p className="mt-1 text-muted-foreground">{vars.trial_lesson_note}</p>}
      {DEMO_MODE && (
        <p role="note" className="mt-4 border border-dashed border-border bg-muted px-3 py-3 text-sm text-muted-foreground">
          This is a demo. Requests are deleted regularly. No phone number or e-mail is asked for or stored.
        </p>
      )}
      <div className="mt-6">
        {classes === null || categories === null ? (
          <SectionError />
        ) : (
          <TrialForm
            demo={DEMO_MODE}
            // A closed class cannot be requested
            classes={classes
              .filter((c) => c.enrollmentStatus?.name !== "Closed")
              .map((c) => ({ value: c.slug, label: c.title }))}
            ageGroups={categories.ageGroups.map((a) => ({ value: a.id, label: a.name }))}
          />
        )}
      </div>
    </div>
  );
}
