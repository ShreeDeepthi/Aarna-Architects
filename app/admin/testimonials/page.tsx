import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import ItemList from "@/components/admin/ItemList";
import { solidBtn } from "@/components/admin/ui";
import { getAdminTestimonialList } from "@/lib/content";
import { requireAdmin } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminTestimonials() {
  await requireAdmin();
  const items = await getAdminTestimonialList();
  return (
    <AdminShell title="Testimonials" active="testimonials" actions={<Link href="/admin/testimonials/new" className={solidBtn}>Add a testimonial</Link>}>
      <ItemList kind="testimonial" base="/admin/testimonials" items={items} />
    </AdminShell>
  );
}
