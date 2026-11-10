import TransitionLink from "@/components/motion/TransitionLink";
import PollenLazy from "@/components/ui/PollenLazy";
import Sprig from "@/components/ui/Sprig";

// Client wording (old site, Profile). ~38 words. Each word brightens 25% -> 100% as you scroll.
const STATEMENT =
  "Good Design gives divinity to space and dignity to all its users, and we welcome you to join us in our efforts to achieve this through the creation of spaces that give spatial and sensorial experiences that last beyond.";

export default function Statement() {
  return (
    <section id="statement" className="surface-dark grain relative overflow-hidden">
      <PollenLazy />
      <Sprig kind="olive" seed={5} className="absolute -right-4 bottom-6 hidden h-[360px] w-[180px] opacity-60 lg:block" />
      <div className="container-x section relative">
        <p className="label text-brass-400" data-reveal="fade">
          Divinity through design
        </p>
        <p
          className="font-display mt-10 max-w-[28ch] text-[clamp(2rem,4.6vw,4.25rem)] font-light leading-[1.12] md:max-w-[34ch]"
          data-reveal="words"
        >
          {STATEMENT.split(" ").map((w, i) => (
            <span key={i} data-word>
              {w}{" "}
            </span>
          ))}
        </p>
        <p className="mt-12" data-reveal="fade">
          <TransitionLink href="/about" className="label link-draw inline-flex min-h-11 items-center text-brass-400">
            Our story →
          </TransitionLink>
        </p>
      </div>
    </section>
  );
}
