/** Text wordmark placeholder. Replace with the client's SVG logo (light + dark): see CLIENT-TODO. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`label whitespace-nowrap tracking-[0.32em] ${className}`}>
      AARNA <span className="font-light opacity-80">ARCHITECTS</span>
    </span>
  );
}
