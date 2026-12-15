import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PostCover } from "@/components/cover";
import { PostList, PostMeta } from "@/components/post-card";
import { TagLinks } from "@/components/tag-links";
import { coverUrl, getPostBySlug, listPosts } from "@/lib/onttle";

// Public address of this app, basePath included (the same value as `siteUrl` in layout.tsx)
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/blog" : "http://localhost:3000/blog")
).replace(/\/+$/, "");

/** schema.org structured data. `<` is escaped so that text from the CMS cannot close the script element. */
function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

// At build time only the first page of latest posts is prerendered; the rest are generated on first request and cached.
export async function generateStaticParams() {
  const { posts } = await listPosts(1);
  const params = posts.filter((p) => p.slug).map((p) => ({ slug: p.slug! }));
  // Cache Components does not allow an empty array → return one placeholder path (404) when there are no posts
  return params.length > 0 ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  if (!post) return {};
  const cover = coverUrl(post);
  const description = post.data.excerpt ?? undefined;
  return {
    title: post.data.title,
    description,
    openGraph: {
      type: "article",
      title: post.data.title,
      description,
      publishedTime: post.published_at ?? undefined,
      images: [cover ?? "/og.png"],
    },
  };
}

async function PostBody({ params }: { params: PageProps<"/posts/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  if (!post) notFound();

  const cover = coverUrl(post);
  const url = `${SITE_URL}/posts/${encodeURIComponent(post.slug ?? "")}`;
  return (
    <article>
      {/* BlogPosting structured data: lets search and answer engines name the article, its dates and its source */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "@id": url,
          mainEntityOfPage: url,
          headline: post.data.title,
          description: post.data.excerpt ?? undefined,
          image: cover ?? `${SITE_URL}/og.png`,
          datePublished: post.published_at ?? undefined,
          dateModified: post.updated_at,
          keywords: post.data.tags?.length ? post.data.tags.join(", ") : undefined,
          author: { "@type": "Organization", name: "Onttle", url: "https://onttle.com" },
          publisher: { "@type": "Organization", name: "Onttle", url: "https://onttle.com" },
        }}
      />
      <header className="mx-auto max-w-3xl">
        <Link href="/" className="inline-block py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          ← All posts
        </Link>
        <PostMeta post={post} className="mt-6" />
        <h1 className="mt-3 text-3xl/tight font-bold tracking-tight text-balance break-words sm:text-5xl/tight">{post.data.title}</h1>
        {post.data.excerpt && <p className="mt-4 text-lg/relaxed text-muted-foreground text-pretty">{post.data.excerpt}</p>}
        <TagLinks tags={post.data.tags} className="mt-6" />
      </header>
      {/* A post with no cover image gets a generated one, in a shallower band */}
      <PostCover
        post={post}
        priority
        sizes="(min-width: 1024px) 976px, 100vw"
        className={`my-10 ${cover ? "aspect-[1200/630]" : "aspect-[3/1]"}`}
      />
      {/* body is Markdown stored in a TEXT column. Raw HTML is not rendered */}
      <div className="prose prose-neutral mx-auto max-w-3xl dark:prose-invert prose-headings:scroll-mt-20">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.data.body ?? ""}</ReactMarkdown>
      </div>
    </article>
  );
}

/** Up to three other recent posts, shown under the article. */
async function MorePosts({ params }: { params: PageProps<"/posts/[slug]">["params"] }) {
  const slug = decodeURIComponent((await params).slug);
  const { posts } = await listPosts(1);
  const others = posts.filter((p) => p.slug !== slug).slice(0, 3);
  if (others.length === 0) return null;
  return (
    <section className="mt-20 border-t border-border pt-10">
      <h2 className="mb-8 font-mono text-xs tracking-wide text-muted-foreground uppercase">More posts</h2>
      <PostList posts={others} empty="" />
    </section>
  );
}

function PostSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse motion-reduce:animate-none" aria-label="Loading post">
      <div className="h-3 w-40 bg-muted" />
      <div className="mt-4 h-10 w-4/5 bg-muted" />
      <div className="mt-4 h-5 w-full bg-muted" />
      <div className="mt-10 aspect-[3/1] bg-muted" />
    </div>
  );
}

export default function PostPage(props: PageProps<"/posts/[slug]">) {
  return (
    <>
      <Suspense fallback={<PostSkeleton />}>
        <PostBody params={props.params} />
      </Suspense>
      <Suspense>
        <MorePosts params={props.params} />
      </Suspense>
    </>
  );
}
