import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Button from "@/components/ui/Button";
import PageTitle from "@/components/ui/PageTitle";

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
      <PageTitle ghost="AARNA" title="Aarna" accent="Profile" quote="Divine through Design" />

      <section className="wrap pb-[80px] pt-14">
        <div className="grid gap-x-12 gap-y-6 text-justify md:grid-cols-2" data-reveal>
          <div className="space-y-5">
            <p>
              <strong className="font-semibold">AARNA Architects</strong> was founded in the year 2018 by Ar. Manasa Devabhaktuni, who has over a decade
              of experience in Architectural and Interior design. She has extensively worked on architecture and interior design of varied genres
              including and not limited to independent residences, multi-used residences, offices, retail spaces, commercial spaces, institutions,
              weekend, and getaway homes.
            </p>
            <p>
              In simple, we classify all spaces we design as lifestyle spaces which can be divided as either Workspaces or Leisure spaces, under which,
              all possible types of projects can be classified.
            </p>
            <p>
              The design experience gained by Ar. Manasa when being mentored by her guru late. Shri Vinu Ponnappa, while working closely with him on
              projects across India and abroad, has a unique common language, i.e. a combination of simplicity, conceptual elegance, sustainability,
              and exclusivity. This common design language percolates through the team and our output.
            </p>
          </div>
          <div className="space-y-5">
            <p>
              All spaces and places, intrinsically have their own positive aura. We believe that good design can make all spaces divine, i.e. elevate
              the already existing positive aura to levels which can be perceived by the mortals or the awakened alike in proportion to their own
              inherent capacities.
            </p>
            <p>
              Divinity through design is not limited to aesthetics or functional utility alone, but it is a holistic integration of all aspects that are
              associated with being human. Good Design gives divinity to space and dignity to all its users, and we welcome you to join us in our
              efforts to achieve this through the creation of spaces that give spatial and sensorial experiences that last beyond.
            </p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-snow pb-[100px]">
        <PageTitle level={2} ghost="ETHOS" title="Our" accent="Ethos" />
        <div className="wrap mt-12 space-y-5 text-center md:px-24" data-reveal>
          <p className="font-heading text-[22px] leading-[1.6] text-ink">
            To make small yet consistent progress and changes in the positive direction, which could have a large and positive cumulative outcome in
            the long run.
          </p>
          <p>
            We believe in the Butterfly effect and hope to be a reckoned design studio in the years to come, while we do our bit daily.
          </p>
          <p>
            For all our patrons, we believe in the act of Dharma, i.e. to offer our professional services with empathy and taking ownership as the
            most essential aspect of our professional service.
          </p>
          <p className="pt-4 text-ink">We will give our best to achieve,</p>
        </div>
        <ul className="wrap mt-8 grid gap-7 md:grid-cols-3" data-reveal="list">
          {ethos.map((e, i) => (
            <li key={e.term} className="card px-8 py-10 text-center" style={{ "--i": i } as CSSProperties}>
              <h3 className="font-heading text-[22px] font-medium text-gold-600">{e.term}</h3>
              <p className="mt-3">{e.meaning}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 text-center" data-reveal>
          <Button href="/about/team">Meet the team</Button>
        </div>
      </section>
    </>
  );
}
