import Motion from "@/components/motion/Motion";

// Re-mounts on every navigation, so Motion re-scans the new page and reverts the old triggers.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Motion />
    </>
  );
}
