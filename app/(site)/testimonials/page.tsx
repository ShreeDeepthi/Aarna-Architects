import type { Metadata } from "next";
import PageTitle from "@/components/ui/PageTitle";
import QuoteCard from "@/components/ui/QuoteCard";
import { getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What clients say about working with Aarna Architects.",
  alternates: { canonical: "/testimonials" },
};

export default async function Testimonials() {
  const list = await getTestimonials();
  // The featured quote is client-chosen (default: first by order) and is listed first.
  const featured = list.find((t) => t.featured) ?? list[0];
  const ordered = featured ? [featured, ...list.filter((t) => t !== featured)] : list;

  return (
    <>
      <PageTitle ghost="TESTIMONIALS" title="Client" accent="Testimonials" />
      <section className="wrap space-y-8 pb-[100px] pt-14">
        {ordered.map((t, i) => (
          <div key={t.id} data-reveal>
            <QuoteCard t={t} tone={i + 1} />
          </div>
        ))}
      </section>
    </>
  );
}
