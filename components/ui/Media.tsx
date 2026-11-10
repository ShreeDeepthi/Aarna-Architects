import Image from "next/image";
import type { MediaData } from "@/lib/content/types";

type Props = {
  media: MediaData;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Ken Burns drift on stills (spec 6.4). Default on. */
  kenburns?: boolean;
  /** Parallax travel as a fraction of height (images 0.08-0.14, video 0.06). */
  parallax?: number;
  /** Clip-path reveal on scroll (spec 5.4). */
  reveal?: boolean;
  /** Show the small "photo to come" label on placeholders. */
  label?: boolean;
};

/**
 * Renders the CMS media field. With a real `poster` it is a next/image (AVIF/WebP); without one it
 * draws a generated forest-light placeholder (an <img>, so LCP behaves like a real poster will).
 * Video clips are mounted by the components that own playback (HeroCarousel, HoverVideo, Lightbox).
 */
export default function Media({
  media,
  className = "",
  sizes = "100vw",
  priority,
  kenburns = true,
  parallax,
  reveal,
  label = true,
}: Props) {
  const tone = (media.tone ?? 0) % 8;
  const isPlaceholder = !media.poster;

  const visual = isPlaceholder ? (
    <>
      <Image
        src={`/placeholders/forest-${tone}.svg`}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        unoptimized
        className="object-cover"
      />
      {label && (
        <span className="still-label" aria-hidden="true">
          Photograph to come
        </span>
      )}
    </>
  ) : (
    <Image
      src={media.poster!.src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      placeholder={media.poster!.blurDataURL ? "blur" : "empty"}
      blurDataURL={media.poster!.blurDataURL}
      className="object-cover"
    />
  );

  const layer = <div className={`absolute inset-0 ${kenburns && isPlaceholder ? "kenburns" : ""}`}>{visual}</div>;
  const inner = reveal ? (
    <div data-reveal-inner className="absolute inset-0">
      {layer}
    </div>
  ) : (
    layer
  );

  return (
    <div
      role="img"
      aria-label={media.alt}
      className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative"} overflow-hidden bg-forest-900 ${className}`}
      data-reveal={reveal ? "image" : undefined}
      data-parallax={parallax}
    >
      {parallax ? (
        <div
          data-parallax-inner
          className="absolute inset-x-0"
          style={{ height: `${100 + parallax * 100}%`, top: `-${parallax * 50}%` }}
        >
          {inner}
        </div>
      ) : (
        inner
      )}
    </div>
  );
}
