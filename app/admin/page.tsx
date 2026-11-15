import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { cardCls, lineBtn, solidBtn } from "@/components/admin/ui";
import { getAdminProjectList, getAdminTestimonialList } from "@/lib/content";
import { requireAdmin } from "@/lib/server/admin-auth";
import { storageMode } from "@/lib/server/admin-store";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  await requireAdmin();
  const [projects, testimonials] = await Promise.all([getAdminProjectList(), getAdminTestimonialList()]);
  const mode = storageMode();
  const added = (l: { source: string }[]) => l.filter((i) => i.source === "added").length;

  return (
    <AdminShell title="Dashboard" active="home">
      {mode === "none" && (
        <p role="alert" className="mb-6 border border-[#b3261e] bg-white p-4 text-[#b3261e]">
          <strong>Saving is switched off:</strong> this server has no storage. Add <code>DATABASE_URL</code> (a Neon Postgres database) to the settings, then redeploy.
        </p>
      )}
      {mode === "files" && (
        <p className="mb-6 border border-line bg-white p-4 text-[14px]">
          Changes are saved on this computer, in the private <code>.data</code> folder. For the live website, add a <code>DATABASE_URL</code> so they are stored in the database instead.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className={cardCls}>
          <h2 className="font-heading text-[22px] font-medium text-ink">Projects</h2>
          <p className="mt-2">
            {projects.length} on the website ({added(projects)} added here, {projects.filter((p) => p.hidden).length} hidden).
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/admin/projects/new" className={solidBtn}>Add a project</Link>
            <Link href="/admin/projects" className={lineBtn}>Edit projects</Link>
          </div>
        </section>
        <section className={cardCls}>
          <h2 className="font-heading text-[22px] font-medium text-ink">Testimonials</h2>
          <p className="mt-2">
            {testimonials.length} in total ({added(testimonials)} added here, {testimonials.filter((t) => t.hidden).length} hidden).
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/admin/testimonials/new" className={solidBtn}>Add a testimonial</Link>
            <Link href="/admin/testimonials" className={lineBtn}>Edit testimonials</Link>
          </div>
        </section>
      </div>

      <section className={`${cardCls} mt-6`}>
        <h2 className="font-heading text-[18px] font-medium text-ink">How it works</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px]">
          <li>Everything you save appears on the website straight away.</li>
          <li>Original projects and testimonials can be edited, hidden, or reset to how they were.</li>
          <li>Photos are shrunk in your browser before they are uploaded. The first photo is the cover.</li>
        </ul>
      </section>
    </AdminShell>
  );
}
