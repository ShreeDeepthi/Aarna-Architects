import TransitionLink from "@/components/motion/TransitionLink";

/** Square button (spec 7): 1px border, inner fill sweeps in over 800ms, arrow shifts 6px. */
export default function Button({
  href,
  children,
  className = "",
  arrow = true,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  arrow?: boolean;
}) {
  return (
    <TransitionLink href={href} className={`btn ${className}`}>
      <span>{children}</span>
      {arrow && (
        <span className="arrow" aria-hidden="true">
          →
        </span>
      )}
    </TransitionLink>
  );
}
