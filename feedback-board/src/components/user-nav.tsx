import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { readSession } from "@/lib/session";

/** The only per-visitor part of the header. It reads cookies, so it renders at request time inside <Suspense>. */
export async function UserNav() {
  const session = await readSession();

  if (!session.signedIn) {
    return (
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/login" className="hover:underline">
          Log in
        </Link>
        <Link href="/signup" className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground transition-colors hover:bg-primary/80 font-medium">
          Sign up
        </Link>
      </nav>
    );
  }

  return (
    <nav className="flex items-center gap-4 text-sm">
      <span className="hidden text-muted-foreground sm:inline">{session.name}</span>
      <form action={logoutAction}>
        <button type="submit" className="hover:underline">
          Log out
        </button>
      </form>
      <Link href="/new" className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground transition-colors hover:bg-primary/80 font-medium">
        New feedback
      </Link>
    </nav>
  );
}
