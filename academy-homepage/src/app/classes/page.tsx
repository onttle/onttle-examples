import type { Metadata } from "next";
import { ClassTabs } from "@/components/class-tabs";
import { SectionError } from "@/components/section-error";
import { getCategories, getClasses } from "@/lib/onttle";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Classes",
  description: "Every class with its level, age group, monthly fee and enrollment status.",
};

export default async function ClassesPage() {
  const [classes, categories] = await Promise.all([getClasses(), getCategories()]);
  return (
    <div className="pt-8">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Classes</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Fees are per month. Tap a class for its schedule and teacher.</p>
      {classes === null || categories === null ? (
        <SectionError />
      ) : (
        <ClassTabs instruments={categories.instruments} classes={classes} />
      )}
    </div>
  );
}
