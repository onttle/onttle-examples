import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { Analytics } from "@/components/analytics";
import { SourceLink } from "@/components/source-link";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Includes the basePath (e.g. https://example.onttle.com/photo-portfolio)
// Falls back to the public address in production, so that the Open Graph image URL is never a localhost one
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/photo-portfolio" : "http://localhost:3000/photo-portfolio");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // public/og.png, the same image as onttle.com. A relative path is joined to metadataBase, basePath included.
  openGraph: { type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  title: { default: "Seo-ha Yun Photography", template: "%s · Seo-ha Yun Photography" },
  description:
    "A photo portfolio example built on Onttle. The AI descriptions and keywords made at upload become alt text, tags and semantic search (Seo-ha Yun is a made-up photographer for this example).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Seo-ha Yun Photography
            </Link>
            <SearchBox />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
        <footer className="mx-auto mt-10 w-full max-w-6xl border-t border-border px-4 pt-8 pb-16 text-xs/relaxed text-muted-foreground">
          Seo-ha Yun is a photographer made up for this example, and the place names point to no specific place. The photo
          descriptions and keywords were written by{" "}
          <a href="https://onttle.com" className="underline">
            Onttle
          </a>
          &apos;s AI at upload, used as they are or corrected by a person.
        </footer>
        <SourceLink />
        <Analytics />
      </body>
    </html>
  );
}
