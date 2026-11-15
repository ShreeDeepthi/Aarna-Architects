/** Text wordmark placeholder (the client's logo SVG replaces it). Raleway, wide tracking. */
export default function Wordmark({ className = "", sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={`inline-block leading-none ${className}`}>
      <span className="block pl-[0.34em] font-heading text-[28px] font-semibold tracking-[0.34em]">AARNA</span>{" "}
      {sub && <span className="mt-1.5 block pl-[0.42em] font-heading text-[10px] font-medium tracking-[0.42em] opacity-80">ARCHITECTS</span>}
    </span>
  );
}
