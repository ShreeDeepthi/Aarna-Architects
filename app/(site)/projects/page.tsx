import type { Metadata } from "next";
import ProjectsBrowser from "@/components/projects/ProjectsBrowser";
import { getProjects } from "@/lib/content";
import { categoryMeta, displayOrder } from "@/lib/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Residential and commercial architecture and interior design projects by Aarna Architects, Hyderabad.",
  alternates: { canonical: "/projects" },
};

export default async function Projects() {
  const projects = await getProjects();
  return <ProjectsBrowser projects={projects} initial="all" meta={categoryMeta} order={displayOrder} />;
}
