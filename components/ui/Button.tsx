import TransitionLink from "@/components/motion/TransitionLink";

/** Outline button (reference: 1px border, 13px bold caps, fills on hover over 0.3s). */
export default function Button({
  href,
  children,
  light,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  /** White outline for dark backgrounds. */
  light?: boolean;
  className?: string;
}) {
  return (
    <TransitionLink href={href} className={`btn ${light ? "btn-light" : ""} ${className}`}>
      {children}
    </TransitionLink>
  );
}
