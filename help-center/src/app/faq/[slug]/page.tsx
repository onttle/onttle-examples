import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getFaq, listFaqs } from "@/lib/onttle";
import { topicLabel } from "@/lib/topics";

// Public address of this app, basePath included (the same value as `siteUrl` in layout.tsx)
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/help-center" : "http://localhost:3000/help-center")
).replace(/\/+$/, "");

/** schema.org structured data. `<` is escaped so that text from the CMS cannot close the script element. */
function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

export async function generateStaticParams() {
  const faqs = await listFaqs();
  const params = faqs.filter((f) => f.slug).map((f) => ({ slug: f.slug! }));
  // Cache Components does not allow an empty array → return one placeholder path (404) when there are no FAQs
  return params.length > 0 ? params : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/faq/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const faq = await getFaq(decodeURIComponent(slug));
  if (!faq) return {};
  return { title: faq.data.question };
}

async function FaqBody({ params }: { params: PageProps<"/faq/[slug]">["params"] }) {
  const { slug } = await params;
  const faq = await getFaq(decodeURIComponent(slug));
  if (!faq) notFound();

  const keywords = faq.data.keywords ?? [];
  return (
    <article>
      {/* FAQPage structured data: the question and its answer, for search and answer engines */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${SITE_URL}/faq/${encodeURIComponent(faq.slug ?? "")}`,
          mainEntity: [
            {
              "@type": "Question",
              name: faq.data.question,
              acceptedAnswer: { "@type": "Answer", text: faq.data.answer ?? "" },
            },
          ],
        }}
      />
      <p className="text-sm text-muted-foreground">{topicLabel(faq.data.topic?.name)}</p>
      <h1 className="mt-2 text-2xl font-bold leading-snug sm:text-3xl tracking-tight">{faq.data.question}</h1>
      {/* answer is Markdown stored in a TEXT column. Raw HTML is not rendered */}
      <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{faq.data.answer ?? ""}</ReactMarkdown>
      </div>
      {keywords.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2 text-sm text-muted-foreground">
          {keywords.map((k) => (
            <li key={k} className="rounded bg-muted px-2 py-0.5">
              {k}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function FaqPage(props: PageProps<"/faq/[slug]">) {
  return (
    <>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <FaqBody params={props.params} />
      </Suspense>
      <div className="mt-16 flex justify-between text-sm">
        <Link href="/" className="hover:underline">
          ← All FAQs
        </Link>
        <Link href="/ask" className="hover:underline">
          Still stuck? Ask AI →
        </Link>
      </div>
    </>
  );
}
