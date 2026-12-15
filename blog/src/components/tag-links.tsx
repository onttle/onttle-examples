import Link from "next/link";

export function TagLinks({ tags, className = "" }: { tags: string[] | null; className?: string }) {
  if (!tags?.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/tags/${encodeURIComponent(tag)}`}
            className="block border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
          >
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
