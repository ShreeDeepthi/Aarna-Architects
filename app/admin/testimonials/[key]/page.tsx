import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import TestimonialEditor, { type TForm } from "@/components/admin/TestimonialEditor";
import { getAdminProjectList, getBaseTestimonial } from "@/lib/content";
import { testimonialFromAdmin, type AdminTestimonialData } from "@/lib/content/admin-merge";
import { requireAdmin } from "@/lib/server/admin-auth";
import { getRecord } from "@/lib/server/admin-store";

export const dynamic = "force-dynamic";

export default async function EditTestimonial({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  const isNew = key === "new";
  const base = isNew ? undefined : await getBaseTestimonial(key);
  const rec = isNew ? null : await getRecord("testimonial", key);
  if (!isNew && !base && !rec) notFound();

  const t = isNew ? undefined : testimonialFromAdmin(key, (rec && !rec.deleted ? rec.data : {}) as Partial<AdminTestimonialData>, base);
  const initial: TForm = {
    author: t?.author ?? "",
    authorTitle: t?.authorTitle ?? "",
    project: t?.project ?? "",
    projectSlug: t?.projectSlug ?? "",
    text: t?.paragraphs.join("\n\n") ?? "",
    signOff: t?.signOff ?? "",
    order: t?.order ?? 100,
    featured: t?.featured ?? false,
    hidden: t?.hidden ?? false,
  };
  const projects = (await getAdminProjectList()).filter((p) => !p.hidden).map((p) => ({ slug: p.key, title: p.title }));

  return (
    <AdminShell title={isNew ? "Add a testimonial" : `Edit: ${initial.author}`} active="testimonials">
      <TestimonialEditor itemKey={isNew ? null : key} initial={initial} projects={projects} />
    </AdminShell>
  );
}
