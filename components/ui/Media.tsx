import Image from "next/image";
import type { MediaData } from "@/lib/content/types";

type Props = {
  media: MediaData;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Black-and-white until hovered (the reference site's project thumbnails and hero are monochrome). */
  gray?: boolean;
  /** Show the small "photograph to come" label on placeholders. */
  label?: boolean;
  /** Show the whole photograph, never cropped (the lightbox). Default: fill the box and crop. */
  contain?: boolean;
};

/**
 * Renders the CMS media field. With a real `poster` it is a next/image (AVIF/WebP); without one it draws a
 * generated architectural placeholder (an <img>, so LCP behaves like a real poster will).
 * Video clips are mounted by the components that own playback (HeroSlider, HoverVideo, Lightbox).
 */
export default function Media({ media, className = "", sizes = "100vw", priority, gray, label = false, contain = false }: Props) {
  const tone = (media.tone ?? 0) % 8;
  const isPlaceholder = !media.poster;
  const filter = gray ? "grayscale transition-[filter] duration-500" : "";

  return (
    <div
      role="img"
      aria-label={media.alt}
      className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative"} overflow-hidden bg-[#d9d9d9] ${className}`}
    >
      {isPlaceholder ? (
        <Image src={`/placeholders/forest-${tone}.svg`} alt="" fill sizes={sizes} priority={priority} unoptimized className={`object-cover ${filter}`} />
      ) : (
        <Image
          src={media.poster!.src}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          placeholder={media.poster!.blurDataURL ? "blur" : "empty"}
          blurDataURL={media.poster!.blurDataURL}
          style={contain ? { objectFit: "contain" } : undefined} // inline, so the blur preview matches
          className={`${contain ? "object-contain" : "object-cover"} ${filter}`}
        />
      )}
      {isPlaceholder && label && (
        <span aria-hidden="true" className="absolute bottom-2 left-3 text-[10px] uppercase tracking-[0.2em] text-white/70">
          Photograph to come
        </span>
      )}
    </div>
  );
}
