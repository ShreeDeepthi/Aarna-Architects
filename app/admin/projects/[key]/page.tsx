import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { getBaseProject } from "@/lib/content";
import { mediaToImage, projectFromAdmin, type AdminImage, type AdminProjectData } from "@/lib/content/admin-merge";
import { requireAdmin } from "@/lib/server/admin-auth";
import { getRecord } from "@/lib/server/admin-store";

export const dynamic = "force-dynamic";

export default async function EditProject({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  const isNew = key === "new";
  const base = isNew ? undefined : await getBaseProject(key);
  const rec = isNew ? null : await getRecord("project", key);
  if (!isNew && !base && !rec) notFound();

  // What the site currently shows for this item (original, or original with edits applied).
  const p = isNew ? undefined : projectFromAdmin(key, (rec && !rec.deleted ? rec.data : {}) as Partial<AdminProjectData>, base);
  const images: AdminImage[] = p && !p.placeholder
    ? [p.hero, ...p.gallery.map((g) => g.media)].map((m) => mediaToImage(m)).filter((x): x is AdminImage => Boolean(x))
    : [];
  const initial = {
    title: p?.title ?? "",
    category: p?.category ?? "residential",
    location: p?.location ?? "",
    year: p?.year ?? "",
    area: p?.area ?? "",
    status: p?.status ?? "",
    brief: p?.brief ?? "",
    designIntent: p?.designIntent ?? "",
    sectionHeading: p?.sections?.[0]?.heading ?? "",
    sectionBody: p?.sections?.[0]?.body ?? "",
    images,
  } satisfies Omit<AdminProjectData, "images"> & { images: AdminImage[] };

  return (
    <AdminShell title={isNew ? "Add a project" : `Edit: ${initial.title}`} active="projects">
      <ProjectEditor itemKey={isNew ? null : key} initial={initial} />
    </AdminShell>
  );
}
