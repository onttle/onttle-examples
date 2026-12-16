import type { Category } from "@/lib/onttle";

// Keyed by the value's name in the "Enrollment status" category. A value the owner adds later gets the neutral style.
const TONES: Record<string, string> = {
  Open: "status-open",
  "Few seats left": "status-few",
  Waitlist: "status-waitlist",
  Closed: "status-closed",
};

/** Enrollment status of a class, as the owner set it in Onttle. */
export function StatusBadge({ status }: { status: Category | null }) {
  if (!status) return null;
  return (
    <span className={`shrink-0 px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[status.name] ?? "status-closed"}`}>
      {status.name}
    </span>
  );
}
