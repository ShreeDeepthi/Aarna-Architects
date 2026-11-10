import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectsBrowser from "@/components/projects/ProjectsBrowser";
import { FilmButton, ProjectGallery } from "@/components/projects/LightboxLauncher";
import JsonLd from "@/components/seo/JsonLd";
import TrackView from "@/components/seo/TrackView";
import TransitionLink from "@/components/motion/TransitionLink";
import Expander from "@/components/ui/Expander";
import Media from "@/components/ui/Media";
import Sprig from "@/components/ui/Sprig";
import { getProject, getProjects } from "@/lib/content";
import { categoryLabel, categoryMeta } from "@/lib/content/projects";
import type { Category } from "@/lib/content/types";
import { site } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return [...Object.keys(categoryMeta).map((slug) => ({ slug })), ...projects.map((p) => ({ slug: p.slug }))];
}

const isCategory = (s: string): s is Category => s in categoryMeta;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (isCategory(slug)) {
    const m = categoryMeta[slug];
    return {
      title: `${m.title} projects`,
      description: m.intro[0] ?? m.quote ?? `${m.title} projects by Aarna Architects, Hyderabad.`,
      alternates: { canonical: `/projects/${slug}` },
    };
  }
  const p = await getProject(slug);
  if (!p) return {};
  const description =
    p.brief?.slice(0, 160) ?? `${p.title}, ${categoryLabel(p.category).toLowerCase()} architecture and interior design by Aarna Architects, ${p.location}.`;
  return {
    title: p.title,
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.title, description, images: p.hero.poster ? [{ url: p.hero.poster.src }] : undefined },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (isCategory(slug)) {
    const projects = await getProjects();
    return <ProjectsBrowser projects={projects} initial={slug} meta={categoryMeta} />;
  }

  const [p, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!p) notFound();
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length]!;

  const meta = [
    { label: "Location", value: p.location },
    { label: "Type", value: categoryLabel(p.category) },
    ...(p.facts?.length ? p.facts : [{ label: "Year", value: p.year ?? "" }, { label: "Area", value: p.area ?? "" }, { label: "Status", value: p.status ?? "" }]),
  ].filter((m) => m.value);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: p.title,
          url: `https://aarna-architects.com/projects/${p.slug}`,
          description: p.brief ?? `${p.title}, ${p.location}`,
          creator: { "@type": "Organization", name: site.name },
          locationCreated: { "@type": "Place", name: p.location },
          ...(p.hero.poster ? { image: p.hero.poster.src } : {}),
        }}
      />

      <TrackView event="project_view" props={{ project: p.slug }} />

      {/* 1. Hero */}
      <section className="surface-dark relative h-svh min-h-[560px] overflow-hidden">
        <div className="absolute inset-0" style={{ viewTransitionName: "project-hero" }}>
          <Media media={p.hero} className="h-full w-full" priority sizes="100vw" label={false} />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/35 to-forest-950/35" />
        <div className="container-x absolute inset-x-0 bottom-0 flex items-end justify-between gap-8 pb-10 md:pb-14">
          <div>
            <p className="label text-brass-400" data-reveal="fade">
              {categoryLabel(p.category)}
            </p>
            <h1 className="mt-4 max-w-[18ch] text-[clamp(2.5rem,7vw,6.5rem)]" data-reveal="lines" data-reveal-on="load">
              {p.title}
            </h1>
          </div>
          <div className="flex flex-col items-end gap-6">
            <FilmButton media={p.hero} />
            <a href="#overview" className="label flex h-11 w-11 items-center justify-center border border-bone-50/40 text-lg">
              <span aria-hidden="true">↓</span>
              <span className="sr-only-x">Scroll to project details</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Meta row */}
      <section id="overview" className="surface-light">
        <div className="container-x pt-16 md:pt-24">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-y border-forest-900/20 py-8 md:grid-cols-4 lg:grid-cols-6" data-reveal="list">
            {meta.map((m) => (
              <div key={m.label}>
                <dt className="label opacity-70">{m.label}</dt>
                <dd className="font-display mt-1 text-2xl font-light">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3. Brief and design intent */}
        <div className="container-x section grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.75rem)]" data-reveal="lines">
              Brief
            </h2>
            <p className="mt-6 max-w-[62ch]" data-reveal="fade">
              {p.brief ?? <span className="opacity-70">The project brief will be added soon.</span>}
            </p>
          </div>
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.75rem)]" data-reveal="lines">
              Design intent
            </h2>
            <p className="mt-6 max-w-[62ch]" data-reveal="fade">
              {p.designIntent ?? <span className="opacity-70">The design intent will be added soon.</span>}
            </p>
          </div>
        </div>

        {/* 4. Read more (inline, no separate page) */}
        {p.sections?.length ? (
          <div className="container-x pb-16 md:pb-24">
            <Expander>
              <div className="grid gap-12 lg:grid-cols-2">
                {p.sections.map((s) => (
                  <section key={s.heading}>
                    <h3 className="font-display text-3xl font-light">{s.heading}</h3>
                    <p className="mt-4 max-w-[62ch]">{s.body}</p>
                  </section>
                ))}
              </div>
            </Expander>
          </div>
        ) : null}
      </section>

      {/* 5. Gallery */}
      <section className="surface-mist">
        <div className="container-x section">
          <h2 className="sr-only-x">Gallery</h2>
          <ProjectGallery items={p.gallery} />
        </div>
      </section>

      {/* 6. Credits */}
      {p.credits?.length ? (
        <section className="surface-dark relative overflow-hidden">
          <Sprig kind="reed" seed={4} className="absolute right-6 top-6 hidden h-[260px] w-[130px] opacity-50 md:block" />
          <div className="container-x section">
            <h2 className="text-[clamp(1.75rem,3vw,2.75rem)]" data-reveal="lines">
              Credits
            </h2>
            <dl className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal="list">
              {p.credits.map((c) => (
                <div key={c.role}>
                  <dt className="label text-brass-400">{c.role}</dt>
                  <dd className="font-display mt-2 text-2xl font-light">{c.name}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {/* 7. Next project: canopy veil (not a View Transition) */}
      <TransitionLink href={`/projects/${next.slug}`} data-cursor="view" className="group surface-dark relative block overflow-hidden">
        <div className="absolute inset-0">
          <Media media={next.hero} className="h-full w-full opacity-60 transition-opacity duration-[1200ms] group-hover:opacity-80" label={false} />
        </div>
        <div className="container-x relative flex min-h-[60svh] flex-col justify-end pb-12 pt-24 md:pb-16">
          <p className="label text-brass-400">Next project</p>
          <p className="font-display mt-3 max-w-[20ch] text-[clamp(2.25rem,6vw,5.5rem)] font-light leading-[1.02]">{next.title}</p>
          <p className="label mt-6 flex items-center gap-3 transition-transform duration-[700ms] group-hover:translate-x-2">
            View <span aria-hidden="true">→</span>
          </p>
        </div>
      </TransitionLink>
    </>
  );
}
