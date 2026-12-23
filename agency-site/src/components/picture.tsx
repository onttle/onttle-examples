import { type Image, sized } from "@/lib/onttle";

/**
 * One Onttle file as an <img>. `src` is this app's /file/<id>, which redirects to a signed URL that lives 5 minutes,
 * so a plain <img> is used: an image optimizer would keep the expired address.
 * width / height come from the file's metadata in Onttle, so the page does not jump while the image loads.
 */
export function Picture({
  image,
  alt,
  minWidth,
  eager = false,
  className = "",
}: {
  image: Image;
  /** Used when the file has no description in Onttle */
  alt: string;
  /** Least width in px the layout needs: a thumbnail preset that wide is used when the project has one */
  minWidth?: number;
  eager?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={minWidth ? sized(image, minWidth) : image.src}
      alt={image.alt || alt}
      width={image.width ?? undefined}
      height={image.height ?? undefined}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`bg-muted ${className}`}
    />
  );
}
