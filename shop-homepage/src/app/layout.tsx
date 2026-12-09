import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SourceLink } from "@/components/source-link";
import { getVariables } from "@/lib/onttle";
import "./globals.css";

export const revalidate = 60;

const FALLBACK_NAME = "Bakery";

export async function generateMetadata(): Promise<Metadata> {
  const vars = await getVariables();
  const name = vars?.shop_name ?? FALLBACK_NAME;
  return {
    title: { default: name, template: `%s · ${name}` },
    description: vars?.shop_tagline ?? "Menu, opening hours and notices.",
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fffbf5" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const vars = await getVariables();
  const name = vars?.shop_name ?? FALLBACK_NAME;
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#fffbf5]/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="truncate text-lg font-bold tracking-tight text-amber-900">
              {name}
            </Link>
            <nav className="flex shrink-0 gap-1 text-sm font-medium">
              <Link href="/menu" className="rounded-full px-3 py-2 hover:bg-stone-100">
                Menu
              </Link>
              <Link href="/notices" className="rounded-full px-3 py-2 hover:bg-stone-100">
                Notices
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-10">{children}</main>
        <footer className="mx-auto w-full max-w-3xl px-4 pt-6 pb-20 text-sm text-stone-500">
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
      </body>
    </html>
  );
}
