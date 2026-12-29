import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Analytics } from "@/components/analytics";
import { SourceLink } from "@/components/source-link";
import { getVariables } from "@/lib/onttle";
import { SITE_URL } from "@/lib/site";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const revalidate = 60;

const FALLBACK_NAME = "Music Academy";

export async function generateMetadata(): Promise<Metadata> {
  const vars = await getVariables();
  const name = vars?.academy_name ?? FALLBACK_NAME;
  return {
    // Includes the basePath. A relative image path is joined to it, basePath included.
    metadataBase: new URL(SITE_URL),
    // public/og.png, the same image as onttle.com. A class page replaces it with its seo_image when one is set.
    openGraph: { type: "website", siteName: name, images: ["/og.png"] },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
    title: { default: name, template: `%s · ${name}` },
    description: vars?.tagline ?? "Classes, weekly timetable, teachers and trial lessons.",
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

const NAV = [
  { href: "/classes", label: "Classes" },
  { href: "/timetable", label: "Timetable" },
  { href: "/teachers", label: "Teachers" },
] as const;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const vars = await getVariables();
  const name = vars?.academy_name ?? FALLBACK_NAME;
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pt-3">
            <Link href="/" className="truncate text-lg font-bold tracking-tight">
              {name}
            </Link>
            <Link href="/trial" className="shrink-0 bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
              Trial lesson
            </Link>
          </div>
          <nav className="mx-auto flex max-w-3xl gap-1 px-1 text-sm font-medium">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="px-3 py-2.5 hover:bg-muted">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-10">{children}</main>
        <footer className="mx-auto mt-10 w-full max-w-3xl border-t border-border px-4 pt-6 pb-20 text-xs/relaxed text-muted-foreground">
          {vars?.instagram_url && (
            <a href={vars.instagram_url} target="_blank" rel="noopener noreferrer" className="mb-3 inline-block underline">
              Instagram
            </a>
          )}
          <p>
            {name} is a made-up academy for this example, and every name, number and address is fictional. The owner
            edits classes, enrollment status, the timetable and teachers, and handles trial lesson requests, in{" "}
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
