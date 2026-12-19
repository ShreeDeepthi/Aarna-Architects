// Custom next/image loader (D-097). Vercel's image optimiser returned 402 once the plan limit was reached,
// so local pictures are served from pre-resized WebP files in public/_w (scripts/make-image-variants.py).
const WIDTHS = [640, 1200];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (!src.startsWith("/") || src.startsWith("//") || !/\.(jpe?g|png|webp)$/i.test(src)) return src;
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `/_w${src.replace(/\.[a-z]+$/i, "")}-${w}.webp`;
}
