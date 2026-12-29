import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Analytics } from "@/components/analytics";
import { SourceLink } from "@/components/source-link";
import { getVariables } from "@/lib/onttle";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const revalidate = 60;

const FALLBACK_NAME = "Bakery";

// Includes the basePath. The Open Graph image URL is built from it.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? "https://example.onttle.com/shop-homepage" : "http://localhost:3000/shop-homepage");

export async function generateMetadata(): Promise<Metadata> {
  const vars = await getVariables();
  const name = vars?.shop_name ?? FALLBACK_NAME;
  return {
    metadataBase: new URL(siteUrl),
    // public/og.png, the same image as onttle.com. A relative path is joined to metadataBase, basePath included.
    openGraph: { type: "website", images: ["/og.png"] },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
    title: { default: name, template: `%s · ${name}` },
    description: vars?.shop_tagline ?? "Menu, opening hours and notices.",
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const vars = await getVariables();
  const name = vars?.shop_name ?? FALLBACK_NAME;
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="truncate text-lg font-bold tracking-tight">
              {name}
            </Link>
            <nav className="flex shrink-0 gap-1 text-sm font-medium">
              <Link href="/menu" className="px-3 py-2 hover:bg-muted">
                Menu
              </Link>
              <Link href="/notices" className="px-3 py-2 hover:bg-muted">
                Notices
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-10">{children}</main>
        <footer className="mx-auto mt-10 w-full max-w-3xl border-t border-border px-4 pt-6 pb-20 text-xs/relaxed text-muted-foreground">
          {vars?.instagram_url && (
            <a href={vars.instagram_url} target="_blank" rel="noopener noreferrer" className="mb-3 inline-block underline">
              Instagram
            </a>
          )}
          <p>
            {name} is a made-up shop for this example, and every name, number and address is fictional. The owner edits
            the menu, sold-out items, hours and notices in{" "}
            <a href="https://onttle.com" className="underline">
              Onttle
            </a>
            .
          </p>
        </footer>
        <SourceLink />
        <Analytics />
      </body>
    </html>
  );
}
