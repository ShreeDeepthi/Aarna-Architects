import TransitionLink from "@/components/motion/TransitionLink";
import type { Project } from "@/lib/content/types";
import HoverVideo from "./HoverVideo";
import Media from "./Media";

/**
 * Project tile (spec 8.3): image scales 1.06 over 1400ms on hover, a title bar slides up, the cursor
 * shows "View", a video preview plays if one exists. Title, location, year and status are always visible.
 */
export default function ProjectCard({
  project,
  variant = "wide",
  priority,
}: {
  project: Pick<Project, "slug" | "title" | "location" | "year" | "status" | "category" | "hero">;
  variant?: "wide" | "tall";
  priority?: boolean;
}) {
  const meta = [project.location, project.year, project.status].filter(Boolean).join(" · ");
  return (
    <TransitionLink
      href={`/projects/${project.slug}`}
      viewTransition
      data-cursor="view"
      className="group block"
    >
      <div data-vt-image className={`relative overflow-hidden ${variant === "wide" ? "aspect-[2/1]" : "aspect-[4/5]"}`}>
        <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]">
          <Media
            media={project.hero}
            className="h-full w-full"
            sizes={variant === "wide" ? "(min-width:768px) 66vw, 100vw" : "(min-width:768px) 33vw, 100vw"}
            priority={priority}
            label={false}
          />
          {project.hero.mp4 && <HoverVideo mp4={project.hero.mp4} webm={project.hero.webm} />}
        </div>
        <div className="label absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-forest-950/85 px-5 py-4 text-bone-50 transition-transform duration-[700ms] ease-[var(--ease-out)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
          <span>View project</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-display text-2xl font-light leading-tight md:text-3xl">{project.title}</h2>
        <p className="label opacity-80">{meta}</p>
      </div>
    </TransitionLink>
  );
}
