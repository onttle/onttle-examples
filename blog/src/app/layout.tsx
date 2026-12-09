import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { SourceLink } from "@/components/source-link";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Includes the basePath (e.g. https://example.onttle.com/blog)
// Falls back to the public address in production, so that the Open Graph image URL is never a localhost one
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/blog" : "http://localhost:3000/blog");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // public/og.png, the same image as onttle.com. A relative path is joined to metadataBase, basePath included.
  openGraph: { type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  title: { default: "Onttle Blog", template: "%s · Onttle Blog" },
  description: "A Next.js tech blog example that uses Onttle as a headless CMS",
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <nav className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
            <Link href="/" className="font-semibold">
              Onttle Blog
            </Link>
            <Form action="/search" className="flex-1 sm:max-w-xs">
              <input
                type="search"
                name="q"
                placeholder="Search"
                aria-label="Search posts"
                className="w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm focus:border-ring focus:outline-none"
              />
            </Form>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">{children}</main>
        <footer className="mx-auto mt-10 w-full max-w-3xl border-t border-border px-4 pt-8 pb-16 text-xs/relaxed text-muted-foreground">
          Content is managed in <a href="https://onttle.com" className="underline">Onttle</a> ·{" "}
          <Link href="/feed.xml" prefetch={false} className="underline">
            RSS
          </Link>
        </footer>
        <SourceLink />
      </body>
    </html>
  );
}
