import type { Metadata } from "next";
import PageTitle from "@/components/ui/PageTitle";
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
      <PageTitle ghost="AWARDS" title="Awards" accent="& Honours" />
      <section className="wrap space-y-16 pb-[100px] pt-14">
        {years.map((y) => (
          <div key={y} className="grid gap-6 md:grid-cols-12">
            <p
              className="font-heading text-[clamp(2.5rem,5vw,4rem)] font-medium leading-none tabular-nums text-gold-600 md:col-span-3"
              data-reveal
              data-count-from={y - 12}
              data-count-to={y}
            >
              {y}
            </p>
            <ul className="divide-y divide-line border-y border-line md:col-span-9" data-reveal="list">
              {awards
                .filter((a) => a.year === y)
                .map((a, i) => (
                  <li key={i} className="grid gap-1 py-6 md:grid-cols-12 md:gap-8" style={{ "--i": i } as React.CSSProperties}>
                    <p className="font-heading text-[13px] font-semibold uppercase tracking-[0.08em] text-gold-700 md:col-span-3">{a.person}</p>
                    <div className="md:col-span-9">
                      <p className="font-heading text-[20px] font-medium leading-snug text-ink">{a.body}</p>
                      <p className="mt-1">{a.detail}</p>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
