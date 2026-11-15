import type { Metadata } from "next";
import DetailsGallery from "@/components/projects/DetailsGallery";
import PageTitle from "@/components/ui/PageTitle";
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
      <PageTitle ghost="WORKS" title="Project" accent="Details" quote="Close-ups of material, light and joinery." />
      <section className="wrap pb-[100px] pt-14">
        <DetailsGallery items={items} />
      </section>
    </>
  );
}
