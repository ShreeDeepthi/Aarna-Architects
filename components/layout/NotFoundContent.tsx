import TransitionLink from "@/components/motion/TransitionLink";
import PageTitle from "@/components/ui/PageTitle";

/** Custom 404 (spec 7). Copy is from the spec. */
export default function NotFoundContent() {
  return (
    <>
      <PageTitle ghost="404" title="This path leads" accent="nowhere." quote="Return to the grove." />
      <section className="wrap pb-24 text-center">
        <TransitionLink href="/" className="btn">
          Back to home
        </TransitionLink>
      </section>
    </>
  );
}
