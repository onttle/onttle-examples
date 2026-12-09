"use client";

import { useState } from "react";
import { CategoryIcon } from "./category-icon";

/**
 * A plain <img> pointing at /menu-photo/<id>, which redirects to a fresh signed URL (not next/image: the URL expires,
 * so it must not be kept in an image cache). If the photo fails to load, or there is none, the category block shows.
 */
export function MenuPhoto({
  url,
  alt,
  category,
  className = "",
}: {
  url: string | null;
  alt: string;
  category: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) return <CategoryIcon category={category} className={className} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`bg-stone-100 object-cover ${className}`} />
  );
}
