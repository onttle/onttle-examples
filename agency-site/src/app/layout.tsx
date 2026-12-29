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

const FALLBACK_NAME = "Studio";

export async function generateMetadata(): Promise<Metadata> {
  const vars = await getVariables();
  const name = vars?.studio_name ?? FALLBACK_NAME;
  return {
    // Includes the basePath. A relative image path is joined to it, basePath included.
    metadataBase: new URL(SITE_URL),
    // public/og.png, the same image as onttle.com. A case study page replaces it with its SEO image or cover.
    openGraph: { type: "website", siteName: name, images: ["/og.png"] },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
    title: { default: name, template: `%s · ${name}` },
    description: vars?.tagline ?? "Case studies, services and the team.",
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
] as const;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const vars = await getVariables();
  const name = vars?.studio_name ?? FALLBACK_NAME;
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:px-3 focus:py-2">
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="truncate text-lg font-bold tracking-tight">
              {name}
            </Link>
            <nav className="flex items-center text-sm font-medium">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="px-2.5 py-2 hover:bg-muted sm:px-3">
                  {item.label}
                </Link>
              ))}
              {vars?.contact_email && (
                <a
                  href={`mailto:${vars.contact_email}`}
                  className="ml-2 hidden bg-primary px-3 py-2 font-semibold text-primary-foreground sm:block"
                >
                  Contact
                </a>
              )}
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10">
          {children}
        </main>
        <footer className="mx-auto mt-10 w-full max-w-5xl border-t border-border px-4 pt-6 pb-20 text-xs/relaxed text-muted-foreground">
          {vars?.instagram_url && (
            <a href={vars.instagram_url} target="_blank" rel="noopener noreferrer" className="mb-3 inline-block underline">
              Instagram
            </a>
          )}
          <p>
            {name} is a made-up studio for this example, and every client, person, number and address is fictional. The
            images are AI-generated. The studio edits case studies, services, the team and testimonials in{" "}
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
