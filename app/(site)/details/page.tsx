import type { Metadata } from "next";
import DetailsGallery from "@/components/projects/DetailsGallery";
import PageHero from "@/components/ui/PageHero";
import { getDetails } from "@/lib/content";

export const metadata: Metadata = {
  title: "Details",
  description: "Close-ups from Aarna Architects projects: materials, lamps, wallpaper and joinery.",
  alternates: { canonical: "/details" },
};

export default async function Details() {
  const items = await getDetails();
  return (
    <>
      <PageHero
        eyebrow="Projects · Details"
        title={<>The <em className="italic">details</em></>}
        lead={<p>Close-ups of material, light and joinery. Photographs will be added as the project archive is supplied.</p>}
      />
      <section className="surface-light">
        <div className="container-x section">
          <DetailsGallery items={items} />
        </div>
      </section>
    </>
  );
}
