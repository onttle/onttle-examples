import type { Metadata } from "next";
import Link from "next/link";
import { telHref } from "@/lib/format";
import { getVariables } from "@/lib/onttle";
import { DEMO_MODE } from "@/lib/site";

export const revalidate = 60;

// Nothing to index, and nothing of what the visitor typed is shown here.
export const metadata: Metadata = { title: "Request received", robots: { index: false } };

export default async function TrialDonePage() {
  const vars = await getVariables();
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Request received</h1>
      <p className="mt-2 text-muted-foreground">
        {DEMO_MODE
          ? "Thank you. This is a demo: the request was saved without contact details, so nobody will get back to you."
          : "Thank you. The academy will get back to you to set a time."}
      </p>
      {vars?.phone && (
        <p className="mt-2 text-muted-foreground">
          In a hurry? Call{" "}
          <a href={telHref(vars.phone)} className="font-medium text-foreground underline">
            {vars.phone}
          </a>
          .
        </p>
      )}
      <Link href="/classes" className="mt-6 inline-block underline">
        Back to classes
      </Link>
    </div>
  );
}
