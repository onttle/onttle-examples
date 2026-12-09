import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-10 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Not found</h1>
      <p className="mt-2 text-muted-foreground">This event does not exist or was removed.</p>
      <Link href="/" className="mt-6 inline-block underline">
        All events
      </Link>
    </div>
  );
}
