import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import ItemList from "@/components/admin/ItemList";
import { solidBtn } from "@/components/admin/ui";
import { getAdminProjectList } from "@/lib/content";
import { requireAdmin } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminProjects() {
  await requireAdmin();
  const items = await getAdminProjectList();
  return (
    <AdminShell title="Projects" active="projects" actions={<Link href="/admin/projects/new" className={solidBtn}>Add a project</Link>}>
      <ItemList kind="project" base="/admin/projects" items={items} />
    </AdminShell>
  );
}
