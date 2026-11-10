import TransitionLink from "@/components/motion/TransitionLink";
import Sprig from "@/components/ui/Sprig";

/** Custom 404 (spec 7). Copy is from the spec. */
export default function NotFoundContent() {
  return (
    <section className="surface-dark grain relative flex min-h-svh items-center overflow-hidden">
      <Sprig kind="fern" seed={31} className="absolute right-8 top-1/4 hidden h-[420px] w-[210px] opacity-60 md:block" />
      <div className="container-x relative">
        <p className="label text-brass-400" data-reveal="fade">
          404
        </p>
        <h1 className="mt-6 max-w-[14ch]" data-reveal="lines" data-reveal-on="load">
          This path leads nowhere.
        </h1>
        <p className="mt-8" data-reveal="fade" data-delay="0.3">
          <TransitionLink href="/" className="body-link font-display text-3xl italic">
            Return to the grove.
          </TransitionLink>
        </p>
      </div>
    </section>
  );
}
