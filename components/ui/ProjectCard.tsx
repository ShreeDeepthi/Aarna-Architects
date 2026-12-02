import TransitionLink from "@/components/motion/TransitionLink";
import type { Project } from "@/lib/content/types";
import HoverVideo from "./HoverVideo";
import Media from "./Media";

/**
 * Project thumbnail as on the reference's list pages: a black-and-white image (colour on hover) with a
 * small caption plate beneath. Title, location, year and status are always visible.
 */
export default function ProjectCard({
  project,
  priority,
}: {
  project: Pick<Project, "slug" | "title" | "location" | "year" | "status" | "category" | "hero">;
  priority?: boolean;
}) {
  const meta = [project.location, project.year, project.status].filter(Boolean).join(" · ");
  const hasPhoto = Boolean(project.hero.poster || project.hero.mp4);
  return (
    <TransitionLink href={`/projects/${project.slug}`} className="card group block overflow-hidden bg-white">
      {hasPhoto && (
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-[800ms] ease-[var(--ease-out)] group-hover:scale-105">
          <Media media={project.hero} className="h-full w-full [&_img]:grayscale [&_img]:transition-[filter] [&_img]:duration-500 group-hover:[&_img]:grayscale-0" sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" priority={priority} />
          {project.hero.mp4 && <HoverVideo mp4={project.hero.mp4} webm={project.hero.webm} />}
        </div>
      </div>
      )}
      <div className={hasPhoto ? "px-4 py-4 text-center" : "border-t-2 border-gold-400 px-4 py-10 text-center"}>
        <h2 className="font-heading text-[15px] font-medium leading-snug text-ink">{project.title}</h2>
        <p className="mt-1 text-[13px] leading-5 text-[#6b6b6b]">{meta}</p>
      </div>
    </TransitionLink>
  );
}
