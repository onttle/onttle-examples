import Link from "next/link";
import { formatDate, postHref, readingMinutes, type Post } from "@/lib/onttle";
import { PostCover } from "./cover";
import { TagLinks } from "./tag-links";

export function PostMeta({ post, className = "" }: { post: Post; className?: string }) {
  return (
    <p className={`font-mono text-xs tracking-wide text-muted-foreground uppercase tabular-nums ${className}`}>
      <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
      <span aria-hidden="true"> · </span>
      {readingMinutes(post.data.body)} min read
    </p>
  );
}

/** A card in the post grid: cover on top, then date, title, excerpt and tags. */
export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group relative flex h-full min-w-0 flex-col">
      <PostCover
        post={post}
        sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[16/10] transition-colors group-hover:border-foreground/40"
      />
      <PostMeta post={post} className="mt-4" />
      <h2 className="mt-2 text-lg/snug font-semibold tracking-tight break-words">
        {/* The link covers the whole card. Tag links sit above it (relative z-10). */}
        <Link href={postHref(post)} className="after:absolute after:inset-0 group-hover:underline">
          {post.data.title}
        </Link>
      </h2>
      {post.data.excerpt && <p className="mt-2 line-clamp-3 text-sm/relaxed text-muted-foreground">{post.data.excerpt}</p>}
      <TagLinks tags={post.data.tags} className="relative z-10 mt-4" />
    </article>
  );
}

/** The newest post, shown large at the top of the first page. */
export function FeaturedPost({ post }: { post: Post }) {
  return (
    <article className="group relative grid gap-6 border border-border bg-card p-4 transition-colors hover:border-foreground/40 sm:p-6 md:grid-cols-2 md:gap-10">
      <PostCover post={post} priority sizes="(min-width: 768px) 480px, 100vw" className="aspect-[16/10]" />
      <div className="flex min-w-0 flex-col justify-center">
        <p className="mb-4 w-fit bg-foreground px-2 py-0.5 font-mono text-xs tracking-wide text-background uppercase">Latest</p>
        <PostMeta post={post} />
        <h2 className="mt-3 text-2xl/tight font-bold tracking-tight text-balance break-words sm:text-3xl/tight">
          <Link href={postHref(post)} className="after:absolute after:inset-0 group-hover:underline">
            {post.data.title}
          </Link>
        </h2>
        {post.data.excerpt && <p className="mt-3 text-base/relaxed text-muted-foreground">{post.data.excerpt}</p>}
        <TagLinks tags={post.data.tags} className="relative z-10 mt-5" />
      </div>
    </article>
  );
}

export function PostList({ posts, empty }: { posts: Post[]; empty: string }) {
  if (posts.length === 0) {
    return <p className="border border-dashed border-border px-6 py-16 text-center text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} />
        </li>
      ))}
    </ul>
  );
}

/** Placeholder with the shape of the post grid, shown while the posts load. */
export function PostListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid animate-pulse gap-x-8 motion-reduce:animate-none gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading posts">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="aspect-[16/10] bg-muted" />
          <div className="mt-4 h-3 w-32 bg-muted" />
          <div className="mt-3 h-5 w-4/5 bg-muted" />
          <div className="mt-3 h-4 w-full bg-muted" />
          <div className="mt-2 h-4 w-2/3 bg-muted" />
        </li>
      ))}
    </ul>
  );
}
