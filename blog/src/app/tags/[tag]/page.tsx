import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostList, PostListSkeleton } from "@/components/post-card";
import { listPostsByTag, listTags } from "@/lib/onttle";

export async function generateStaticParams() {
  const tags = await listTags();
  // Cache Components does not allow an empty array → return one placeholder path (404) when there are no posts
  return tags.length > 0 ? tags.map((t) => ({ tag: t.name })) : [{ tag: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/tags/[tag]">): Promise<Metadata> {
  const { tag } = await params;
  return { title: `#${decodeURIComponent(tag)}` };
}

async function TagPosts({ params }: { params: PageProps<"/tags/[tag]">["params"] }) {
  const tag = decodeURIComponent((await params).tag);
  const posts = await listPostsByTag(tag);
  if (posts.length === 0) notFound();
  return (
    <>
      <header className="mb-10 border-b border-border pb-8">
        <Link href="/" className="inline-block py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          ← All posts
        </Link>
        <p className="mt-6 font-mono text-xs tracking-wide text-muted-foreground uppercase">
          Topic · {posts.length === 1 ? "1 post" : `${posts.length} posts`}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight break-words">#{tag}</h1>
      </header>
      <PostList posts={posts} empty="" />
    </>
  );
}

export default function TagPage(props: PageProps<"/tags/[tag]">) {
  return (
    <Suspense fallback={<PostListSkeleton count={3} />}>
      <TagPosts params={props.params} />
    </Suspense>
  );
}
