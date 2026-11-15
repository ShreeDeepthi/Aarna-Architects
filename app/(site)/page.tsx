import type { Metadata } from "next";
import AboutIntro from "@/components/home/AboutIntro";
import CategoryTiles from "@/components/home/CategoryTiles";
import Glimpses from "@/components/home/Glimpses";
import HeroSlider from "@/components/home/HeroSlider";
import TestimonialsSlider from "@/components/home/TestimonialsSlider";
import WhyUs from "@/components/home/WhyUs";
import PageTitle from "@/components/ui/PageTitle";
import { getHeroSlides, getSelectedProjects, getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "Aarna Architects | Architecture and Interior Design, Hyderabad" },
  description:
    "Divine through Design. Aarna Architects is an architecture and interior design studio in Hyderabad creating residential and commercial spaces with conceptual elegance and sensorial depth.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [slides, selected, testimonials] = await Promise.all([getHeroSlides(), getSelectedProjects(), getTestimonials()]);

  return (
    <>
      <HeroSlider slides={slides} />
      <AboutIntro />
      <CategoryTiles />
      <WhyUs />
      <Glimpses items={selected} />
      <section className="relative overflow-hidden pb-[100px]">
        <PageTitle level={2} ghost="TESTIMONIALS" title="Testimonials" className="pb-12" />
        <TestimonialsSlider items={testimonials} />
      </section>
    </>
  );
}
