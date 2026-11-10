import type { Metadata } from "next";
import Media from "@/components/ui/Media";
import PageHero from "@/components/ui/PageHero";
import { getTeam } from "@/lib/content";

export const metadata: Metadata = {
  title: "Team",
  description: "The architects, designers and site team behind Aarna Architects, led by Ar. Manasa Devabhaktuni and Ar. Ravi S.K.",
  alternates: { canonical: "/about/team" },
};

const initials = (n: string) =>
  n
    .replace(/^Ar\.\s*/, "")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

export default async function Team() {
  const team = await getTeam();
  const lead = team.filter((m) => m.featured);
  const rest = team.filter((m) => !m.featured);

  return (
    <>
      <PageHero eyebrow="About · Team" title={<>The people <em className="italic">behind</em> the work</>} />

      <section className="surface-light">
        <div className="container-x section space-y-24">
          {lead.map((m, i) => (
            <article key={m.name} className={`grid items-start gap-10 lg:grid-cols-12 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <div className="group lg:col-span-5">
                <Media
                  media={m.photo ?? { kind: "image", alt: `${m.name}, portrait (photograph to come)`, tone: i + 2 }}
                  className="aspect-[4/5] w-full grayscale transition-[filter] duration-[800ms] ease-[var(--ease-soft)] group-hover:grayscale-0"
                  reveal
                  sizes="(min-width:1024px) 40vw, 100vw"
                  kenburns={false}
                />
              </div>
              <div className="lg:col-span-6 lg:col-start-7">
                <h2 className="text-[clamp(2rem,3.6vw,3.25rem)]" data-reveal="lines">
                  {m.name}
                </h2>
                <p className="label mt-3 opacity-80" data-reveal="fade">
                  {m.role}
                </p>
                <div className="hairline my-8 w-24" />
                <div className="space-y-5" data-reveal="fade">
                  {m.bio?.split("\n").map((para, k) => <p key={k}>{para}</p>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="surface-mist">
        <div className="container-x section">
          <h2 className="text-[clamp(1.75rem,3vw,2.75rem)]" data-reveal="lines">
            Meet our creative minds
          </h2>
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4" data-reveal="list">
            {rest.map((m, i) => (
              <li key={m.name} className="group">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Media
                    media={m.photo ?? { kind: "image", alt: `${m.name}, portrait (photograph to come)`, tone: i }}
                    className="h-full w-full grayscale transition-[filter] duration-[800ms] ease-[var(--ease-soft)] group-hover:grayscale-0"
                    sizes="(min-width:1024px) 22vw, 50vw"
                    kenburns={false}
                    label={false}
                  />
                  <span aria-hidden="true" className="font-display absolute left-4 top-3 text-4xl font-light text-bone-50/70">
                    {initials(m.name)}
                  </span>
                </div>
                <p className="font-display mt-4 text-2xl font-light">{m.name}</p>
                <p className="label mt-1 opacity-80">{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
