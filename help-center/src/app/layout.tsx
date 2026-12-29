import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Analytics } from "@/components/analytics";
import { SourceLink } from "@/components/source-link";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Includes the basePath (e.g. https://example.onttle.com/help-center)
// Falls back to the public address in production, so that the Open Graph image URL is never a localhost one
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/help-center" : "http://localhost:3000/help-center");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // public/og.png, the same image as onttle.com. A relative path is joined to metadataBase, basePath included.
  openGraph: { type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  title: { default: "Noteforge Help Center", template: "%s · Noteforge Help Center" },
  description: "A help center example built with Onttle FAQs and an AI Agent (Noteforge is a fictional service for this example)",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto max-w-3xl px-4 py-4">
            <Link href="/" className="font-semibold">
              Noteforge Help Center
            </Link>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Form action="/search" className="flex-1">
                <input
                  type="search"
                  name="q"
                  placeholder="Search for help"
                  aria-label="Search FAQs"
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus:border-ring focus:outline-none"
                />
              </Form>
              <Link
                href="/ask"
                className="rounded-md bg-primary px-4 py-2 text-center text-sm text-primary-foreground transition-colors hover:bg-primary/80 font-medium"
              >
                Ask AI
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">{children}</main>
        <footer className="mx-auto mt-10 w-full max-w-3xl border-t border-border px-4 pt-8 pb-16 text-xs/relaxed text-muted-foreground">
          Noteforge is a fictional service for this example. FAQs and AI answers are managed in{" "}
          <a href="https://onttle.com" className="underline">
            Onttle
          </a>
          .
        </footer>
        <SourceLink />
        <Analytics />
      </body>
    </html>
  );
}
