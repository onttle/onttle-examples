"use client";

import { useState } from "react";
import { CategoryIcon } from "./category-icon";

/**
 * A plain <img> from the signed URL that came with this render (not next/image: the URL expires, so it must not be
 * kept in an image cache). If the URL has already expired, or there is no photo, the category block shows instead.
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
