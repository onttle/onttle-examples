import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { faqHref, searchFaqs } from "@/lib/onttle";
import { topicLabel } from "@/lib/topics";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

async function Results({ query }: { query: string }) {
  const results = await searchFaqs(query);
  const askHref = `/ask?q=${encodeURIComponent(query)}`;

  if (results.length === 0) {
    return (
      <p className="text-muted-foreground">
        No similar FAQs found.{" "}
        <Link href={askHref} className="underline">
          Ask AI
        </Link>
      </p>
    );
  }
  return (
    <>
      <ul className="space-y-4">
        {results.map((faq) => (
          <li key={faq.id} className="rounded-lg border border-border px-4 py-3">
            <Link href={faqHref(faq)} className="font-medium hover:underline">
              {faq.data.question}
            </Link>
            <p className="mt-1 text-xs text-muted-foreground">
              {topicLabel(faq.data.topic?.name)} · similarity {faq.score.toFixed(2)}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-muted-foreground">
        Not what you were looking for?{" "}
        <Link href={askHref} className="underline">
          Ask AI
        </Link>
      </p>
    </>
  );
}

async function SearchBody({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? "";

  return (
    <>
      <Form action="/search" className="mb-10 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="e.g. I want to change my payment method"
          aria-label="Search query"
          className="flex-1 rounded-md border border-input bg-transparent px-3 py-2 focus:border-ring focus:outline-none"
        />
        <button className="rounded-md bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary/80 font-medium">
          Search
        </button>
      </Form>
      {query ? (
        <>
          <p className="mb-6 text-sm text-muted-foreground">FAQs similar in meaning to &ldquo;{query}&rdquo;</p>
          <Suspense key={query} fallback={<p className="text-muted-foreground">Searching…</p>}>
            <Results query={query} />
          </Suspense>
        </>
      ) : (
        <p className="text-muted-foreground">Finds FAQs with a similar meaning, even when the words do not match exactly.</p>
      )}
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Semantic search</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <SearchBody searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
