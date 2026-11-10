import type { Metadata } from "next";
import AwardsBand from "@/components/home/AwardsBand";
import ClosingCall from "@/components/home/ClosingCall";
import HeroCarousel from "@/components/home/HeroCarousel";
import Portals from "@/components/home/Portals";
import SelectedWorks from "@/components/home/SelectedWorks";
import Statement from "@/components/home/Statement";
import TestimonialsCarousel from "@/components/home/TestimonialsCarousel";
import WhyUs from "@/components/home/WhyUs";
import { getAwardNames, getHeroSlides, getSelectedProjects, getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "Aarna Architects | Architecture and Interior Design, Hyderabad" },
  description:
    "Divine through Design. Aarna Architects is an architecture and interior design studio in Hyderabad creating residential and commercial spaces with conceptual elegance and sensorial depth.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [slides, selected, names, testimonials] = await Promise.all([
    getHeroSlides(),
    getSelectedProjects(),
    getAwardNames(),
    getTestimonials(),
  ]);

  return (
    <>
      <HeroCarousel slides={slides} />
      <Statement />
      <Portals />
      <WhyUs />
      <SelectedWorks items={selected} />
      <AwardsBand names={names} />
      <TestimonialsCarousel items={testimonials} />
      <ClosingCall />
    </>
  );
}
