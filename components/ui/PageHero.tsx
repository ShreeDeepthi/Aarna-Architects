import Sprig from "./Sprig";

/** Dark intro band for inner pages: eyebrow, line-revealed H1, optional lead. */
export default function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="surface-dark grain relative overflow-hidden pb-16 pt-[calc(var(--header-h)+64px)] md:pb-24 md:pt-[calc(var(--header-h)+112px)]">
      <Sprig kind="fern" seed={11} className="absolute -right-6 top-24 hidden h-[420px] w-[210px] opacity-60 md:block" />
      <div className="container-x relative">
        <p className="label text-brass-400" data-reveal="fade">
          {eyebrow}
        </p>
        <h1 className="mt-6 max-w-[16ch] text-[clamp(2.75rem,7vw,6.5rem)]" data-reveal="lines" data-reveal-on="load">
          {title}
        </h1>
        {lead && (
          <div className="mt-8 max-w-[62ch] text-sage-300" data-reveal="fade" data-delay="0.2">
            {lead}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
