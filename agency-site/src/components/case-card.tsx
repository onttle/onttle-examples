import Link from "next/link";
import type { CaseStudy } from "@/lib/onttle";
import { Picture } from "./picture";

export function CaseCard({ study, eager = false }: { study: CaseStudy; eager?: boolean }) {
  const facts = [study.clientName, study.year?.toString()].filter(Boolean).join(" · ");
  return (
    <Link href={`/work/${study.slug}`} className="group block">
      {study.cover ? (
        <Picture
          image={study.cover}
          alt={`${study.title}: cover image`}
          minWidth={800}
          eager={eager}
          className="aspect-[3/2] w-full object-cover"
        />
      ) : (
        // A case without a cover keeps its place in the grid
        <div aria-hidden="true" className="flex aspect-[3/2] w-full items-center justify-center bg-muted text-sm text-muted-foreground">
          {study.clientName || study.title}
        </div>
      )}
      {facts && <p className="mt-3 text-sm text-muted-foreground">{facts}</p>}
      <h3 className="mt-1 text-lg font-semibold text-foreground underline-offset-4 group-hover:underline">{study.title}</h3>
      {study.summary && <p className="mt-1 text-sm text-muted-foreground">{study.summary}</p>}
      {study.services.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {study.services.map((service) => (
            <li key={service.id} className="bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
              {service.name}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}
