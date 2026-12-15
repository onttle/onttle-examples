import Image from "next/image";
import { coverUrl, type Post } from "@/lib/onttle";

/** FNV-1a hash of a string, used as the seed of the generated cover. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small seeded random number generator (mulberry32): the same seed always draws the same cover. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLS = 8;
const ROWS = 5;
const CELL = 40;
const OPACITIES = [0.08, 0.16, 0.32, 0.9];

/**
 * A cover drawn from the post's slug, for posts with no cover image: a grid of squares, circles and quarter
 * circles in the text colour. It is plain SVG, so it follows light and dark mode and needs no image request.
 */
export function GeneratedCover({ seed, className = "" }: { seed: string; className?: string }) {
  const next = random(hash(seed));
  const shapes: React.ReactNode[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const kind = next();
      const opacity = OPACITIES[Math.floor(next() * OPACITIES.length)];
      const corner = Math.floor(next() * 4);
      const x = col * CELL;
      const y = row * CELL;
      const key = `${row}-${col}`;
      if (kind < 0.42) continue;
      if (kind < 0.6) {
        shapes.push(<rect key={key} x={x} y={y} width={CELL} height={CELL} opacity={opacity} />);
      } else if (kind < 0.88) {
        // Quarter circle whose centre is one corner of the cell
        const cx = corner % 2 === 0 ? x : x + CELL;
        const cy = corner < 2 ? y : y + CELL;
        const ax = corner % 2 === 0 ? x + CELL : x;
        const ay = corner < 2 ? y + CELL : y;
        const sweep = corner === 0 || corner === 3 ? 1 : 0;
        shapes.push(
          <path key={key} d={`M${cx} ${cy}L${ax} ${cy}A${CELL} ${CELL} 0 0 ${sweep} ${cx} ${ay}Z`} opacity={opacity} />,
        );
      } else {
        shapes.push(<circle key={key} cx={x + CELL / 2} cy={y + CELL / 2} r={CELL / 2} opacity={opacity} />);
      }
    }
  }
  return (
    <svg
      viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`bg-muted fill-current text-foreground ${className}`}
    >
      {shapes}
    </svg>
  );
}

/** The post's cover image, or a generated cover when the post has none. The parent sets the size and ratio. */
export function PostCover({
  post,
  sizes,
  priority = false,
  className = "",
}: {
  post: Post;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const cover = coverUrl(post);
  return (
    <div className={`relative overflow-hidden border border-border ${className}`}>
      {cover ? (
        <Image src={cover} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <GeneratedCover seed={post.slug ?? post.id} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
