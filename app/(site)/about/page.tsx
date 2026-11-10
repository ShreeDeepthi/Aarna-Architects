import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Media from "@/components/ui/Media";
import PageHero from "@/components/ui/PageHero";
import Sprig from "@/components/ui/Sprig";

export const metadata: Metadata = {
  title: "About",
  description:
    "Aarna Architects was founded in 2018 by Ar. Manasa Devabhaktuni. Our philosophy: divinity through design, spaces that elevate their own positive aura.",
  alternates: { canonical: "/about" },
};

const ethos = [
  { term: "Bhoghyadhyam", meaning: "Usefulness and utility" },
  { term: "Sukhadarshanam", meaning: "Visual and physical aesthetics" },
  { term: "Ramya", meaning: "That which causes joyousness or inner delight, both in you, the user, and in us when we engage with the space" },
];

// All copy on this page is the client's own wording from the old site (Profile / Our Ethos).
export default function About() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={
          <>
            Divinity through <em className="italic">design</em>
          </>
        }
        lead={
          <p>
            AARNA Architects was founded in the year 2018 by Ar. Manasa Devabhaktuni, who has over a decade of experience in Architectural and
            Interior design. She has extensively worked on architecture and interior design of varied genres including and not limited to
            independent residences, multi-used residences, offices, retail spaces, commercial spaces, institutions, weekend, and getaway homes.
          </p>
        }
      />

      {/* Philosophy */}
      <section className="surface-light relative overflow-hidden">
        <div className="container-x section grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <blockquote className="font-display text-[clamp(2rem,3.8vw,3.5rem)] font-light italic leading-[1.1]" data-reveal="lines">
              Good Design gives divinity to space and dignity to all its users.
            </blockquote>
          </div>
          <div className="space-y-6 lg:col-span-6 lg:col-start-7">
            <p data-reveal="fade">
              All spaces and places, intrinsically have their own positive aura. We believe that good design can make all spaces divine, i.e.
              elevate the already existing positive aura to levels which can be perceived by the mortals or the awakened alike in proportion to
              their own inherent capacities.
            </p>
            <p data-reveal="fade">
              Divinity through design is not limited to aesthetics or functional utility alone, but it is a holistic integration of all aspects
              that are associated with being human. Good Design gives divinity to space and dignity to all its users, and we welcome you to join
              us in our efforts to achieve this through the creation of spaces that give spatial and sensorial experiences that last beyond.
            </p>
          </div>
        </div>
      </section>

      {/* Workspaces and Leisure spaces */}
      <section className="surface-mist relative overflow-hidden">
        <div className="container-x section">
          <p className="max-w-[40ch] font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-light leading-snug" data-reveal="fade">
            In simple, we classify all spaces we design as lifestyle spaces which can be divided as either Workspaces or Leisure spaces, under
            which, all possible types of projects can be classified.
          </p>
          <div className="mt-14 grid gap-px bg-forest-900/20 md:grid-cols-2" data-reveal="list">
            {["Workspaces", "Leisure spaces"].map((t, i) => (
              <div key={t} className="surface-mist p-8 md:p-12">
                <p className="font-display text-sm tabular-nums opacity-70">0{i + 1}</p>
                <h2 className="mt-4 text-[clamp(2rem,3.4vw,3rem)]">{t}</h2>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder story */}
      <section className="surface-dark grain relative overflow-hidden">
        <Sprig kind="palm" seed={9} className="absolute -left-10 bottom-0 hidden h-[420px] w-[300px] opacity-50 lg:block" />
        <div className="container-x section grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Media
              media={{ kind: "image", alt: "Portrait of Ar. Manasa Devabhaktuni (photograph to come)", tone: 3 }}
              className="aspect-[4/5] w-full"
              reveal
              parallax={0.08}
              sizes="(min-width:1024px) 40vw, 100vw"
            />
          </div>
          <div className="space-y-6 lg:col-span-6 lg:col-start-7">
            <p className="label text-brass-400" data-reveal="fade">
              Founder story
            </p>
            <p className="font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-light leading-snug" data-reveal="fade">
              The design experience gained by Ar. Manasa when being mentored by her guru late. Shri Vinu Ponnappa, while working closely with him
              on projects across India and abroad, has a unique common language, i.e. a combination of simplicity, conceptual elegance,
              sustainability, and exclusivity.
            </p>
            <p className="text-sage-300" data-reveal="fade">
              This common design language percolates through the team and our output.
            </p>
          </div>
        </div>
      </section>

      {/* Ethos */}
      <section className="surface-dark-2 relative overflow-hidden">
        <div className="dappled" aria-hidden="true" />
        <div className="container-x section relative">
          <p className="label text-brass-400" data-reveal="fade">
            Our ethos
          </p>
          <div className="mt-8 grid gap-14 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <p className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-[1.15]" data-reveal="fade">
                To make small yet consistent progress and changes in the positive direction, which could have a large and positive cumulative
                outcome in the long run.
              </p>
              <p data-reveal="fade">
                We believe in the <em className="font-display text-xl italic">Butterfly effect</em> and hope to be a reckoned design studio in the
                years to come, while we do our bit daily.
              </p>
              <p data-reveal="fade">
                For all our patrons, we believe in the act of <em className="font-display text-xl italic">Dharma</em>, i.e. to offer our
                professional services with empathy and taking ownership as the most essential aspect of our professional service.
              </p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="text-sage-300" data-reveal="fade">
                We will give our best to achieve,
              </p>
              <ul className="mt-6 divide-y divide-brass-400/30 border-y border-brass-400/30" data-reveal="list">
                {ethos.map((e) => (
                  <li key={e.term} className="py-6">
                    <p className="font-display text-3xl font-light italic">{e.term}</p>
                    <p className="mt-2 text-sage-300">{e.meaning}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-16" data-reveal="fade">
            <Button href="/about/team">Meet the team</Button>
          </div>
        </div>
      </section>
    </>
  );
}
