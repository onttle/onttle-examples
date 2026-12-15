import Link from "next/link";
import { Suspense } from "react";
import { FeaturedPost, PostList, PostListSkeleton } from "@/components/post-card";
import { listPosts, listTags } from "@/lib/onttle";

async function Tags() {
  const tags = await listTags();
  if (tags.length === 0) return null;
  return (
    <nav aria-label="Topics" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-xs tracking-wide text-muted-foreground uppercase">Topics</span>
      {tags.map((t) => (
        <Link
          key={t.name}
          href={`/tags/${encodeURIComponent(t.name)}`}
          className="border border-border px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors hover:border-foreground"
        >
          #{t.name} <span className="text-muted-foreground">{t.count}</span>
        </Link>
      ))}
    </nav>
  );
}

async function Posts({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { page: raw } = await searchParams;
  const page = Math.max(1, Number(raw) || 1);
  const { posts, pagination } = await listPosts(page);
  // The newest post is shown large, on the first page only
  const featured = page === 1 ? posts[0] : undefined;
  const rest = featured ? posts.slice(1) : posts;

  return (
    <>
      {featured && <FeaturedPost post={featured} />}
      {(rest.length > 0 || !featured) && (
        <div className={featured ? "mt-14" : ""}>
          <PostList posts={rest} empty="No posts published yet. Publish a post in Onttle and it will appear here." />
        </div>
      )}
      {pagination.totalPages > 1 && (
        <nav className="mt-16 flex items-center justify-between border-t border-border pt-4 text-sm *:py-2" aria-label="Pagination">
          {page > 1 ? (
            <Link href={page === 2 ? "/" : `/?page=${page - 1}`} className="hover:underline">
              ← Newer posts
            </Link>
          ) : (
            <span />
          )}
          <span className="font-mono text-xs text-muted-foreground">
            {page} / {pagination.totalPages}
          </span>
          {page < pagination.totalPages ? (
            <Link href={`/?page=${page + 1}`} className="hover:underline">
              Older posts →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

export default function Home(props: PageProps<"/">) {
  return (
    <>
      <section className="hero-grid -mx-4 -mt-10 mb-10 border-b border-border px-4 py-14 sm:-mx-6 sm:px-6 sm:py-20">
        <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">Next.js · Headless CMS · AI agents</p>
        <h1 className="mt-4 max-w-3xl text-4xl/tight font-bold tracking-tight text-balance sm:text-5xl/tight">
          Notes on building a blog that updates without a redeploy
        </h1>
        <p className="mt-5 max-w-2xl text-lg/relaxed text-muted-foreground text-pretty">
          Every post here is written and published in Onttle, a headless CMS. The site reads it over a REST API, caches
          it, and refreshes the page when the post changes.
        </p>
      </section>
      <div className="mb-10 min-h-7">
        <Suspense>
          <Tags />
        </Suspense>
      </div>
      <Suspense fallback={<PostListSkeleton />}>
        <Posts searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
