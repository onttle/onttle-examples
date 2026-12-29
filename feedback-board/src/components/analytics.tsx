import Script from "next/script";

// Google Analytics 4. Off unless NEXT_PUBLIC_GOOGLE_ANALYTICS_ID (a "G-…" measurement ID) is set in the
// deployment's environment, so a copy of this example never reports to someone else's property.
const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;

/** Loads gtag.js after the page is interactive. Page views on client-side navigation are counted by GA4 itself. */
export function Analytics() {
  if (!GA_ID || !/^G-[A-Z0-9]+$/.test(GA_ID)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
