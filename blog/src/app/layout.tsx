import type { Metadata, Viewport } from "next";
import Form from "next/form";
import Link from "next/link";
import { Analytics } from "@/components/analytics";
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

// Browser UI colour follows the page background in light and dark mode
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#content"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:bg-foreground focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:text-background"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <nav className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4 sm:px-6">
            <Link href="/" translate="no" className="flex h-11 items-center gap-2 font-semibold tracking-tight">
              <span aria-hidden="true" className="size-3 bg-foreground" />
              Onttle Blog
            </Link>
            <Link href="/" className="hidden py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block">
              Posts
            </Link>
            <Link
              href="/feed.xml"
              prefetch={false}
              className="hidden py-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              RSS
            </Link>
            <Form action="/search" className="ml-auto w-full max-w-44 sm:max-w-60">
              <input
                type="search"
                name="q"
                placeholder="Search posts…"
                autoComplete="off"
                aria-label="Search posts"
                className="h-9 w-full border border-input bg-transparent px-3 text-base placeholder:text-muted-foreground sm:text-sm"
              />
            </Form>
          </nav>
        </header>
        <main id="content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">{children}</main>
        <footer className="mt-16 border-t border-border">
          <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-10 pb-20 text-sm sm:flex-row sm:items-start sm:justify-between sm:px-6">
            <div>
              <p translate="no" className="flex items-center gap-2 font-semibold tracking-tight">
                <span aria-hidden="true" className="size-3 bg-foreground" />
                Onttle Blog
              </p>
              <p className="mt-2 max-w-sm text-muted-foreground">
                A Next.js blog starter. Posts are managed in{" "}
                <a href="https://onttle.com" className="underline underline-offset-4 hover:text-foreground">
                  Onttle
                </a>
                , a headless CMS with a REST API.
              </p>
            </div>
            <ul className="flex gap-6 text-muted-foreground *:*:inline-block *:*:py-2">
              <li>
                <Link href="/" className="hover:text-foreground">
                  Posts
                </Link>
              </li>
              <li>
                <Link href="/feed.xml" prefetch={false} className="hover:text-foreground">
                  RSS
                </Link>
              </li>
              <li>
                <a href="https://github.com/onttle/onttle-examples/tree/main/blog" className="hover:text-foreground">
                  Source
                </a>
              </li>
              <li>
                <a href="https://onttle.com/docs" className="hover:text-foreground">
                  Docs
                </a>
              </li>
            </ul>
          </div>
        </footer>
        <SourceLink />
        <Analytics />
      </body>
    </html>
  );
}
