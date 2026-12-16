import { initials } from "@/lib/format";
import type { Teacher } from "@/lib/onttle";

/** The teacher's photo through /photo/[id], or a block with their initials when no photo is uploaded. */
export function TeacherAvatar({ teacher, className = "" }: { teacher: Teacher; className?: string }) {
  if (!teacher.photoUrl) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center bg-muted font-semibold tracking-wide text-muted-foreground ${className}`}
      >
        {initials(teacher.name)}
      </div>
    );
  }
  // Plain <img>: the route answers with a redirect to a signed URL that expires, which an image optimizer must not keep.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={teacher.photoUrl} alt={teacher.name} loading="lazy" className={`bg-muted object-cover ${className}`} />;
}
