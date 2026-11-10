import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Sprig from "@/components/ui/Sprig";
import { getAwards } from "@/lib/content";

export const metadata: Metadata = {
  title: "Awards & Honours",
  description: "Awards and honours received by Ar. Manasa Devabhaktuni and Aarna Architects, 2022 and 2023.",
  alternates: { canonical: "/recognitions/awards" },
};

export default async function Awards() {
  const awards = await getAwards();
  const years = [...new Set(awards.map((a) => a.year))].sort((a, b) => b - a);

  return (
    <>
      <PageHero eyebrow="Recognitions" title={<>Awards &amp; <em className="italic">honours</em></>} />
      <section className="surface-dark-2 grain relative overflow-hidden">
        <Sprig kind="palm" seed={14} className="absolute -right-10 bottom-0 hidden h-[420px] w-[300px] opacity-40 lg:block" />
        <div className="container-x section relative space-y-24">
          {years.map((y) => (
            <div key={y} className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <p
                  className="font-display text-[clamp(4rem,9vw,8rem)] font-light leading-none tabular-nums text-brass-400"
                  data-reveal="count"
                  data-count-from={y - 12}
                  data-count-to={y}
                >
                  {y}
                </p>
              </div>
              <ul className="divide-y divide-brass-400/30 border-y border-brass-400/30 lg:col-span-9" data-reveal="list">
                {awards
                  .filter((a) => a.year === y)
                  .map((a, i) => (
                    <li key={i} className="grid gap-2 py-7 md:grid-cols-12 md:gap-8">
                      <p className="label text-sage-300 md:col-span-3">{a.person}</p>
                      <div className="md:col-span-9">
                        <p className="font-display text-2xl font-light leading-snug md:text-3xl">{a.body}</p>
                        <p className="mt-2 text-sage-300">{a.detail}</p>
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
