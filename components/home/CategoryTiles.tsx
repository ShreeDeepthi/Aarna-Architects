import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import type { MediaData } from "@/lib/content/types";

const tiles: { label: string; href: string; media: MediaData }[] = [
  { label: "Residential", href: "/projects/residential", media: { kind: "image", alt: "Residential, placeholder artwork", tone: 2 } },
  { label: "Commercial", href: "/projects/commercial", media: { kind: "image", alt: "Commercial, placeholder artwork", tone: 5 } },
  { label: "Details", href: "/details", media: { kind: "image", alt: "Details, placeholder artwork", tone: 6 } },
];

/** Three tall tiles (reference). On desktop the hovered tile widens while its neighbours narrow. */
export default function CategoryTiles() {
  return (
    <section className="tiles flex flex-col lg:h-[750px] lg:flex-row" data-reveal>
      {tiles.map((t) => (
        <TransitionLink key={t.label} href={t.href} className="tile on-dark group relative block h-[300px] overflow-hidden lg:h-full">
          <Media media={t.media} className="absolute inset-0" sizes="(min-width:1024px) 50vw, 100vw" />
          <div aria-hidden="true" className="absolute inset-0 bg-black/50 transition-colors duration-500 group-hover:bg-black/35" />
          <h3 className="absolute inset-0 flex items-center justify-center font-heading text-[34px] font-normal text-white">{t.label}</h3>
        </TransitionLink>
      ))}
    </section>
  );
}
