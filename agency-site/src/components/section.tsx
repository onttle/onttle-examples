export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-16">
      <div className="mb-5 flex items-baseline justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export const moreLink = "shrink-0 text-sm font-medium text-foreground underline underline-offset-4";

export const button = "inline-flex min-h-12 items-center justify-center px-5 text-base font-semibold";
