import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Media from "@/components/ui/Media";
import PageTitle from "@/components/ui/PageTitle";
import { getTeam } from "@/lib/content";

export const metadata: Metadata = {
  title: "Team",
  description: "The architects, designers and site team behind Aarna Architects, led by Ar. Manasa Devabhaktuni and Ar. Ravi S.K.",
  alternates: { canonical: "/about/team" },
};

export default async function Team() {
  const team = await getTeam();
  const lead = team.filter((m) => m.featured);
  const rest = team.filter((m) => !m.featured);

  return (
    <>
      <PageTitle ghost="AARNA" title="Team @ Aarna" accent="Architects" />

      <section className="wrap space-y-20 pb-[90px] pt-14">
        {lead.map((m, i) => (
          <article key={m.name} className="mx-auto max-w-[900px] text-center" data-reveal>
            <div className="mx-auto h-[260px] w-[220px]">
              <Media media={m.photo ?? { kind: "image", alt: `${m.name}, portrait (photograph to come)`, tone: i + 2 }} className="h-full w-full [&_img]:grayscale" sizes="220px" />
            </div>
            <h2 className="mt-5 font-heading text-[22px] font-medium text-gold-700">{m.name}</h2>
            <p className="text-[15px]">{m.role}</p>
            <div className="mt-6 space-y-4 text-justify">
              {m.bio?.split("\n").map((para, k) => (
                <p key={k}>{para}</p>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="relative overflow-hidden bg-snow pb-[100px]">
        <PageTitle level={2} ghost="TEAM" title="Meet Our" accent="Creative Minds" />
        <ul className="wrap mt-14 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4" data-reveal="list">
          {rest.map((m, i) => (
            <li key={m.name} className="text-center" style={{ "--i": i } as CSSProperties}>
              <div className="aspect-[4/5] w-full">
                <Media media={m.photo ?? { kind: "image", alt: `${m.name}, portrait (photograph to come)`, tone: i }} className="h-full w-full [&_img]:grayscale [&_img]:transition-[filter] [&_img]:duration-500 hover:[&_img]:grayscale-0" sizes="(min-width:1024px) 270px, 50vw" />
              </div>
              <p className="mt-4 font-heading text-[18px] font-medium text-ink">{m.name}</p>
              <p className="text-[14px]">{m.role}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
