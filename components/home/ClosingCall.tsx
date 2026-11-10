import Button from "@/components/ui/Button";
import Media from "@/components/ui/Media";
import PollenLazy from "@/components/ui/PollenLazy";

/** Spec 8.1.8: closing call over a still, forest-toned image. */
export default function ClosingCall() {
  return (
    <section className="surface-dark relative flex min-h-[80svh] items-center overflow-hidden">
      <Media
        media={{ kind: "image", alt: "Forest light study, placeholder", tone: 6 }}
        className="absolute inset-0"
        parallax={0.1}
        label={false}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-forest-950/60" />
      <PollenLazy count={26} />
      <div className="container-x relative py-24 text-center">
        <h2 className="mx-auto max-w-[16ch] text-[clamp(2.5rem,6vw,5.5rem)]" data-reveal="lines">
          Let us design your <em className="italic">next space</em>
        </h2>
        <div className="mt-12" data-reveal="fade" data-delay="0.2">
          <Button href="/contact">Start a conversation</Button>
        </div>
      </div>
    </section>
  );
}
