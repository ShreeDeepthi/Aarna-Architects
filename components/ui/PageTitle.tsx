import type { CSSProperties } from "react";

/**
 * The reference site's title block: a huge pale watermark word whose letters appear one by one, a centred
 * Raleway title with one tan accent word, and an italic quote line.
 */
export default function PageTitle({
  ghost,
  title,
  accent,
  quote,
  level = 1,
  joined,
  className = "",
}: {
  ghost: string;
  title: string;
  accent?: string;
  quote?: React.ReactNode;
  level?: 1 | 2;
  /** No space before the accent (e.g. "Glimp" + "ses"). */
  joined?: boolean;
  className?: string;
}) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <div className={`relative px-5 pb-[10px] pt-[100px] text-center md:pt-[120px] ${className}`}>
      <span aria-hidden="true" className="ghost" data-ghost style={{ top: "calc(50% - 22px)", "--n": [...ghost].length } as CSSProperties}>
        {[...ghost].map((ch, i) => (
          <span key={i} className="gl" style={{ "--i": i } as CSSProperties}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </span>
      <H className="title relative" data-reveal>
        {title}
        {accent && (
          <>
            {joined ? "" : " "}
            <span className="accent">{accent}</span>
          </>
        )}
      </H>
      {quote && (
        <p className="quote-line relative mx-auto mt-6 max-w-[720px]" data-reveal data-d="0.1" style={{ "--d": "0.1s" } as CSSProperties}>
          {quote}
        </p>
      )}
    </div>
  );
}
