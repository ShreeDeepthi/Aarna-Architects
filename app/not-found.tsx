import NotFoundContent from "@/components/layout/NotFoundContent";
import SiteShell from "@/components/layout/SiteShell";
import Motion from "@/components/motion/Motion";

export const metadata = { title: "Page not found", robots: { index: false } };

// Unmatched URLs render here (outside the (site) group), so it re-creates the site chrome itself.
export default function RootNotFound() {
  return (
    <SiteShell>
      <NotFoundContent />
      <Motion />
    </SiteShell>
  );
}
