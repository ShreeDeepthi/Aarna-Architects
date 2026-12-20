import type { CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Media from "@/components/ui/Media";
import { photo } from "@/lib/content/static";

/** Intro (reference: title with a tan accent word, short text, READ MORE, overlapping image squares). */
export default function AboutIntro() {
  return (
    <section className="relative overflow-hidden">
      <div className="wrap sec relative grid items-center gap-14 pt-[110px] md:grid-cols-2 md:pt-[150px]">
        <span aria-hidden="true" className="ghost ghost-left" data-ghost style={{ top: 10, left: 20, translate: "none", textAlign: "left", width: "auto", "--n": 5 } as CSSProperties}>
          {[..."ABOUT"].map((ch, i) => (
            <span key={i} className="gl" style={{ "--i": i } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>

        <div className="relative md:pr-8">
          <h2 className="title" data-reveal>
            Divine through <span className="accent">Design</span>
          </h2>
          {/* Client's wording from the old site's home intro (the injected spam link is removed). */}
          <p className="mt-6 text-justify" data-reveal style={{ "--d": "0.1s" } as CSSProperties}>
            <strong className="font-semibold">AARNA Architects</strong> was founded in the year 2018 by Ar. Manasa Devabhaktuni, has over a decade of
            experience in Architectural and Interior design. She has extensively worked on architecture and interior design of varied genres including
            and not limited to independent residences, multi-used residences, offices, retail spaces, commercial spaces, institutions, weekend, and
            getaway homes.
          </p>
          <div className="mt-10" data-reveal style={{ "--d": "0.2s" } as CSSProperties}>
            <Button href="/about">
              Read More<span className="sr-only-x"> about Aarna Architects</span>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto aspect-[555/590] w-full max-w-[555px]" data-reveal style={{ "--d": "0.15s" } as CSSProperties}>
          <div className="absolute left-0 top-[37%] h-[61%] w-[65%] bg-charcoal">
            <Media media={{ ...photo("/projects/home-in-a-mango-orchard/41.jpg"), alt: "" }} className="absolute inset-0 opacity-60 [&_img]:object-left [&_img]:grayscale" sizes="360px" />
            <span aria-hidden="true" className="absolute inset-y-0 left-0 flex w-[16%] rotate-180 items-center justify-center font-brand text-[clamp(0.8rem,2.2vw,1.5rem)] font-normal tracking-[0.22em] text-white [writing-mode:vertical-rl]">AARNA</span>
          </div>
          <div className="absolute right-0 top-0 h-[80%] w-[84%] bg-charcoal">
            <Media media={photo("/projects/home-in-a-mango-orchard/09.jpg")} className="absolute inset-0 [&_img]:grayscale" sizes="468px" />
          </div>
        </div>
      </div>
    </section>
  );
}
