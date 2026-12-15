import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { PostList } from "@/components/post-card";
import { searchPosts } from "@/lib/onttle";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? "";

  return (
    <>
      <Form action="/search" className="mb-10 flex max-w-2xl gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Find posts by keyword…"
          autoComplete="off"
          aria-label="Search query"
          className="h-11 min-w-0 flex-1 border border-input bg-transparent px-4 placeholder:text-muted-foreground"
        />
        <button type="submit" className="h-11 bg-primary px-5 font-medium text-primary-foreground transition-colors hover:bg-primary/80">Search</button>
      </Form>
      {query ? (
        <>
          <p className="mb-8 font-mono text-xs tracking-wide text-muted-foreground uppercase">Results for &ldquo;{query}&rdquo;</p>
          <PostList posts={await searchPosts(query)} empty="No results. Try a different keyword." />
        </>
      ) : (
        <p className="text-muted-foreground">Enter a keyword to search titles and post bodies.</p>
      )}
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <>
      <h1 className="mb-6 text-4xl font-bold tracking-tight">Search</h1>
      <Suspense fallback={<p className="text-muted-foreground">Searching…</p>}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
