import { Analytics } from "@/components/analytics";
import { SourceLink } from "@/components/source-link";
import { defaultLocale, isLocale, locales } from "@/i18n/locales";
import { Geist_Mono } from "next/font/google";
// Same fonts as onttle.com: Pretendard for text, Geist Mono for code
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "../globals.css";

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Both languages are generated at build time. Any other value reaches the page, which answers 404.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <html lang={isLocale(locale) ? locale : defaultLocale} className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <SourceLink />
        <Analytics />
      </body>
    </html>
  );
}
