import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import type { MediaData } from "@/lib/content/types";

const portals: { label: string; href: string; blurb: string; media: MediaData }[] = [
  { label: "Residential", href: "/projects/residential", blurb: "Homes shaped around the way you live.", media: { kind: "image", alt: "Residential, placeholder forest light study", tone: 2 } },
  { label: "Commercial", href: "/projects/commercial", blurb: "Workspaces and retail that work as hard as you do.", media: { kind: "image", alt: "Commercial, placeholder forest light study", tone: 5 } },
  { label: "Details", href: "/details", blurb: "The close-ups: material, light and joinery.", media: { kind: "image", alt: "Details, placeholder forest light study", tone: 7 } },
];

/** Three tall panels (spec 8.1.3). Desktop: flex 1 -> 2.2 over 1200ms on hover. Mobile: snap-scroll cards. */
export default function Portals() {
  return (
    <section className="surface-light relative">
      <div className="container-x section pb-10 md:pb-14">
        <h2 className="max-w-[18ch]" data-reveal="lines">
          Three ways into <em className="italic">our work</em>
        </h2>
      </div>
      <div
        className="portals flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-[72px] lg:h-[78vh] lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
        data-reveal="list"
      >
        {portals.map((p) => (
          <TransitionLink
            key={p.label}
            href={p.href}
            data-cursor="view"
            className="portal group relative block min-h-[68svh] min-w-[82%] snap-center overflow-hidden text-bone-50 lg:min-h-0 lg:min-w-0"
          >
            <Media media={p.media} className="absolute inset-0" sizes="(min-width:1024px) 40vw, 82vw" label={false} />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 transition-transform duration-[1200ms] ease-[var(--ease-inout)] lg:translate-y-6 lg:p-10 lg:group-hover:translate-y-0 lg:group-focus-visible:translate-y-0">
              <h3 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-light leading-none">{p.label}</h3>
              <p className="mt-3 max-w-[30ch] text-bone-50/90 transition-opacity duration-[1200ms] lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
                {p.blurb}
              </p>
            </div>
          </TransitionLink>
        ))}
      </div>
    </section>
  );
}
