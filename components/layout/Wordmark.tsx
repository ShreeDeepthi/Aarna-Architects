/** Text wordmark placeholder (the client's logo SVG replaces it). Century Gothic (D-078), wide tracking. */
export default function Wordmark({ className = "", sub = true }: { className?: string; sub?: boolean }) {
  return (
    <span className={`inline-block text-center leading-none ${className}`}>
      <span className="block pl-[0.34em] font-brand text-[28px] font-normal tracking-[0.34em]">AARNA</span>{" "}
      {sub && <span className="mt-1.5 block pl-[0.42em] font-brand text-[10px] font-normal tracking-[0.42em] opacity-80">ARCHITECTS</span>}
    </span>
  );
}
