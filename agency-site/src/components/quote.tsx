import Link from "next/link";
import type { CaseStudy, Testimonial } from "@/lib/onttle";

/** One testimonial. `study` is the case it is linked to by its REFERENCE column, when the page wants a link to it. */
export function Quote({ testimonial, study }: { testimonial: Testimonial; study?: CaseStudy | null }) {
  const by = [testimonial.authorName, testimonial.authorTitle].filter(Boolean).join(", ");
  return (
    <figure className="flex h-full flex-col border border-border p-5">
      <blockquote className="flex-1 text-foreground">“{testimonial.quote}”</blockquote>
      {by && <figcaption className="mt-4 text-sm text-muted-foreground">{by}</figcaption>}
      {study && (
        <Link href={`/work/${study.slug}`} className="mt-2 text-sm font-medium text-foreground underline underline-offset-4">
          Read the case study
        </Link>
      )}
    </figure>
  );
}
