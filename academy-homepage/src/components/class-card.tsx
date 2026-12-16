import Link from "next/link";
import { formatFee } from "@/lib/format";
import type { AcademyClass } from "@/lib/onttle";
import { StatusBadge } from "./status-badge";

export function ClassCard({ cls }: { cls: AcademyClass }) {
  const fee = formatFee(cls.monthlyFee);
  const facts = [cls.level?.name, cls.ageGroup?.name].filter(Boolean).join(" · ");
  return (
    <Link href={`/classes/${cls.slug}`} className="block border border-border bg-background p-4 hover:bg-muted">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-semibold text-foreground">{cls.title}</h3>
        <StatusBadge status={cls.enrollmentStatus} />
      </div>
      {cls.summary && <p className="mt-1 text-sm text-muted-foreground">{cls.summary}</p>}
      <p className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
        <span className="text-muted-foreground">{facts}</span>
        {fee && (
          <span className="font-semibold text-foreground">
            {fee} <span className="font-normal text-muted-foreground">/ month</span>
          </span>
        )}
      </p>
    </Link>
  );
}
