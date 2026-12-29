import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "@/components/user-nav";
import { Analytics } from "@/components/analytics";
import { SourceLink } from "@/components/source-link";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Includes the basePath (e.g. https://example.onttle.com/feedback-board)
// Falls back to the public address in production, so that the Open Graph image URL is never a localhost one
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/feedback-board" : "http://localhost:3000/feedback-board");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // public/og.png, the same image as onttle.com. A relative path is joined to metadataBase, basePath included.
  openGraph: { type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  title: { default: "MemoFarm Feedback", template: "%s · MemoFarm Feedback" },
  description:
    "A members-only feedback board built with Onttle members and table permission rules (MemoFarm is a fictional service for this example)",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-4">
            <Link href="/" className="font-semibold">
              MemoFarm Feedback
            </Link>
            <Suspense fallback={<span className="h-8" />}>
              <UserNav />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">{children}</main>
        <footer className="mx-auto mt-10 w-full max-w-2xl border-t border-border px-4 pt-8 pb-16 text-xs/relaxed text-muted-foreground">
          MemoFarm is a fictional note app made up for this example. Anyone can read; members post; only the
          author can edit or delete. Sign-in and permissions run on{" "}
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
