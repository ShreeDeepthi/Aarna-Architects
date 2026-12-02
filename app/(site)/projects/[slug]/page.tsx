import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import ProjectsBrowser from "@/components/projects/ProjectsBrowser";
import { FilmButton, ProjectGallery } from "@/components/projects/LightboxLauncher";
import JsonLd from "@/components/seo/JsonLd";
import TrackView from "@/components/seo/TrackView";
import TransitionLink from "@/components/motion/TransitionLink";
import Expander from "@/components/ui/Expander";
import Media from "@/components/ui/Media";
import PageTitle from "@/components/ui/PageTitle";
import { getProject, getProjects } from "@/lib/content";
import { categoryLabel, categoryMeta } from "@/lib/content/projects";
import type { Category } from "@/lib/content/types";
import { site } from "@/lib/site";

export const dynamicParams = true; // projects added in the admin get their page on first visit

/** The client's long texts keep their paragraph breaks (blank line between paragraphs). */
const paragraphs = (text: string) => text.split(/\n\s*\n/).filter(Boolean);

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
  const hasPhotos = Boolean(p.hero.poster || p.hero.mp4);
  const photos = p.gallery.filter((g) => g.media.poster);
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length]!;

  const meta = [
    { label: "Location", value: p.location },
    { label: "Type", value: categoryLabel(p.category) },
    ...(p.facts?.length ? p.facts : [{ label: "Year", value: p.year ?? "" }, { label: "Area", value: p.area ?? "" }, { label: "Status", value: p.status ?? "" }]),
  ].filter((m) => m.value);

  return (
    <>
      <TrackView event="project_view" props={{ project: p.slug }} />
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

      <PageTitle ghost="WORKS" title={p.title} quote={`${categoryLabel(p.category)} · ${p.location}`} />

      {hasPhotos && (
        <section className="wrap mt-12">
          <div className="relative aspect-[16/8]" data-reveal>
            <Media media={p.hero} className="absolute inset-0" priority sizes="(min-width:1180px) 1140px, 100vw" />
          </div>
          <div className="mt-6 text-center">
            <FilmButton media={p.hero} />
          </div>
        </section>
      )}

      <section className="wrap pt-14">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-8 text-center md:grid-cols-4 lg:grid-cols-6" data-reveal="list">
          {meta.map((m, i) => (
            <div key={m.label} style={{ "--i": i } as CSSProperties}>
              <dt className="font-heading text-[12px] font-semibold uppercase tracking-[0.1em] text-[#6b6b6b]">{m.label}</dt>
              <dd className="mt-1 font-heading text-[20px] font-medium text-ink">{m.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Brief and design intent: shown only when the client's text exists. Long texts keep their paragraphs. */}
      <section className={`wrap grid gap-14 pb-12 pt-16 ${p.brief && p.designIntent ? "md:grid-cols-2" : "mx-auto max-w-[900px]"}`}>
        {!p.brief && !p.designIntent && (
          <p className="text-center text-[#6b6b6b]" data-reveal>
            The project description will be added soon.
          </p>
        )}
        {p.brief && (
          <div data-reveal>
            <h2 className="title">{p.designIntent ? "Brief" : <>Design <span className="accent">scope</span></>}</h2>
            <div className="mt-5 space-y-4 text-justify">
              {paragraphs(p.brief).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </div>
        )}
        {p.designIntent && (
          <div data-reveal style={{ "--d": "0.1s" } as CSSProperties}>
            <h2 className="title">
              Design <span className="accent">intent</span>
            </h2>
            <div className="mt-5 space-y-4 text-justify">
              {paragraphs(p.designIntent).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </div>
        )}
      </section>

      {p.sections?.length ? (
        <div className="wrap pb-12">
          <Expander>
            <div className="grid gap-12 md:grid-cols-2">
              {p.sections.map((s) => (
                <section key={s.heading}>
                  <h3 className="font-heading text-[24px] font-medium">{s.heading}</h3>
                  <div className="mt-4 space-y-4 text-justify">
                    {paragraphs(s.body).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </Expander>
        </div>
      ) : null}

      {photos.length > 0 && (
        <section className="wrap pb-[90px] pt-8">
          <h2 className="sr-only-x">Gallery</h2>
          <ProjectGallery items={photos} />
        </section>
      )}

      {p.credits?.length ? (
        <section className="bg-snow py-[70px]">
          <div className="wrap">
            <h2 className="title text-center" data-reveal>
              Credits
            </h2>
            <dl className="mt-10 grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4" data-reveal="list">
              {p.credits.map((c, i) => (
                <div key={c.role} style={{ "--i": i } as CSSProperties}>
                  <dt className="font-heading text-[12px] font-semibold uppercase tracking-[0.1em] text-gold-700">{c.role}</dt>
                  <dd className="mt-1 font-heading text-[20px] font-medium text-ink">{c.name}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      <TransitionLink href={`/projects/${next.slug}`} className="hover-tile on-dark block h-[320px]">
        <div className="zoom absolute inset-0 bg-[#2b2b2b]">
          {next.hero.poster && <Media media={next.hero} className="h-full w-full [&_img]:grayscale" />}
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white">
          <p className="font-heading text-[13px] font-semibold uppercase tracking-[0.12em] text-gold-200">Next project</p>
          <p className="mt-2 px-6 font-heading text-[clamp(1.75rem,4vw,2.5rem)] font-normal">{next.title}</p>
        </div>
      </TransitionLink>
    </>
  );
}
