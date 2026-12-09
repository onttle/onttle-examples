import Link from "next/link";
export function TagLinks({ tags, className = "" }: { tags: string[] | null; className?: string }) {
  if (!tags?.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/tags/${encodeURIComponent(tag)}`}
            className="bg-muted px-2.5 py-0.5 text-sm text-foreground hover:bg-foreground/10"
          >
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
