import type { Metadata } from "next";
import PageTitle from "@/components/ui/PageTitle";
import { getAwards } from "@/lib/content";
import Media from "@/components/ui/Media";

export const metadata: Metadata = {
  title: "Awards & Honours",
  description: "Awards and honours received by Ar. Manasa Devabhaktuni and Aarna Architects, 2022 to 2026.",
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
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between md:col-span-9">
                      <div>
                        <p className="font-heading text-[20px] font-medium leading-snug text-ink">{a.body}</p>
                        {a.detail && <p className="mt-1">{a.detail}</p>}
                      </div>
                      {a.image?.poster && (
                        <div className="group w-[170px] shrink-0" style={{ aspectRatio: `${a.image.poster.width} / ${a.image.poster.height}` }}>
                          <Media media={a.image} gray className="h-full w-full group-hover:[&_img]:grayscale-0" sizes="170px" />
                        </div>
                      )}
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
