import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { noticeDates } from "@/components/notice-list";
import { getNotice } from "@/lib/onttle";
import { todayInSeoul } from "@/lib/today";

export const revalidate = 60;
// No notice is prerendered at build time; each one is rendered on its first visit, then cached like the other pages.
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/notices/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const notice = await getNotice(slug, todayInSeoul().date);
  return { title: notice?.title ?? "Notice" };
}

export default async function NoticePage({ params }: PageProps<"/notices/[slug]">) {
  const { slug } = await params;
  const notice = await getNotice(slug, todayInSeoul().date);
  if (!notice) notFound();
  const dates = noticeDates(notice);

  return (
    <article className="pt-8">
      <Link href="/notices" className="text-sm font-medium text-foreground underline underline-offset-4">
        ← All notices
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-foreground tracking-tight">{notice.title}</h1>
      {dates && <p className="mt-1 text-sm text-muted-foreground">{dates}</p>}
      {/* EDITOR column: Onttle returns the body as rendered HTML (body.html), written by the shop in the dashboard. */}
      <div className="notice-body mt-6" dangerouslySetInnerHTML={{ __html: notice.html }} />
    </article>
  );
}
