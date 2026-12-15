"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  // Never show error details (response body, keys) on screen.
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Could not load the posts</h1>
      <p className="mt-2 text-muted-foreground">Please try again in a moment.</p>
      <button type="button" onClick={reset} className="mt-6 px-2 py-2 underline underline-offset-4">
        Try again
      </button>
    </div>
  );
}
