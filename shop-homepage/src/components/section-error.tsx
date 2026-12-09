/** Stands in for one section whose Onttle call failed; the rest of the page still renders. */
export function SectionError() {
  return (
    <p className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-center text-sm text-stone-500">
      Couldn&apos;t load this section.
    </p>
  );
}
