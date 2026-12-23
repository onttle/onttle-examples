import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Not found</h1>
      <p className="mt-2 text-muted-foreground">This page does not exist, or the case study is no longer published.</p>
      <Link href="/work" className="mt-6 inline-block underline">
        See all work
      </Link>
    </div>
  );
}
