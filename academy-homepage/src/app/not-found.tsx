import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Not found</h1>
      <p className="mt-2 text-muted-foreground">This page does not exist, or the class is no longer listed.</p>
      <Link href="/classes" className="mt-6 inline-block underline">
        See all classes
      </Link>
    </div>
  );
}
