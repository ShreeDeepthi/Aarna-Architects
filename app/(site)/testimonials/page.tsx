import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import QuoteCard from "@/components/ui/QuoteCard";
import { getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What clients say about working with Aarna Architects.",
  alternates: { canonical: "/testimonials" },
};

export default async function Testimonials() {
  const list = await getTestimonials();
  // The featured quote is client-chosen; defaults to the first by order.
  const featured = list.find((t) => t.featured) ?? list[0];
  const rest = list.filter((t) => t !== featured);

  return (
    <>
      <PageHero eyebrow="Testimonials" title={<>In their <em className="italic">words</em></>} />
      <section className="surface-light">
        <div className="container-x section">
          {featured && (
            <div className="max-w-[60ch] border-b border-forest-900/20 pb-16 md:max-w-[75ch]" data-reveal="fade">
              <QuoteCard t={featured} large />
            </div>
          )}
          <ul className="mt-16 grid gap-x-16 gap-y-16 md:grid-cols-2" data-reveal="list">
            {rest.map((t) => (
              <li key={t.id}>
                <QuoteCard t={t} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
