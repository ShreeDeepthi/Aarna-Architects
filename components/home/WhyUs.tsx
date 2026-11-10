import Sprig from "@/components/ui/Sprig";

// CLIENT TO APPROVE: rewritten from the old site's "Why Us" copy (typos fixed, the stray French
// fragment "gouts et preferences" rendered in English). Meaning and claims are unchanged.
const blocks = [
  {
    title: "Thoughtful professionals",
    body: "The difference between a well-made space and the rest is the time you willingly spend in it. We bring experience with a wide variety of materials, global exposure over the last two decades, and a deep understanding of both evergreen and current trends in regional and international design. That lets us find the most appropriate, functional solution for each patron’s tastes and preferences. Every project we deliver is exclusive, unique, functionally aesthetic and customised to our patrons’ delight.",
  },
  {
    title: "Customer delight",
    body: "To clap, you need two hands. We believe in transparency and in a shared, time-bound journey towards our patrons’ dreams and aspirations, and we take ownership beyond contractual obligations to secure the outcome they want. We give each project our best, which is why four out of every five projects we do are nominated for, or mentioned in, design media, regional design festivals and national design competitions for their originality, exclusivity and functional aesthetics.",
  },
  {
    title: "Space and architect",
    body: "We acknowledge that architects and the spaces they create from various materials are the same at the most basic level: we are both space dust. As Frank Lloyd Wright put it, buildings too are children of the Earth and the Sun. We believe, philosophically, in the personhood of spaces. When a space chooses us through our patrons to design their workspace or lifestyle space, it is that energy whose requirements we are obligated to fulfil, and we do so in the right spirit, with our best intentions.",
  },
];

/** Spec 8.1.4: sticky left column, three blocks revealing one by one, dappled light behind. */
export default function WhyUs() {
  return (
    <section className="surface-dark-2 grain relative overflow-hidden">
      <div aria-hidden="true" className="dappled" />
      <div className="mist-top" aria-hidden="true" />
      <Sprig kind="leaf" seed={2} className="absolute -right-8 top-1/3 hidden h-[420px] w-[210px] opacity-50 lg:block" />
      <div className="container-x section relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+48px)]">
            <p className="label text-brass-400" data-reveal="fade">
              Why Us
            </p>
            <h2 className="mt-6 max-w-[12ch]" data-reveal="lines">
              Why <em className="italic">Aarna</em>
            </h2>
            <blockquote className="font-display mt-10 max-w-[34ch] text-2xl font-light italic text-sage-300" data-reveal="fade">
              &ldquo;Architecture is the learned game, correct and magnificent, of forms assembled in the light.&rdquo;
              <footer className="label mt-4 not-italic">Le Corbusier</footer>
            </blockquote>
          </div>
        </div>
        <div className="space-y-20 lg:col-span-7 lg:space-y-32 lg:pt-24">
          {blocks.map((b, i) => (
            <article key={b.title} data-reveal="fade">
              <p className="label text-brass-400">0{i + 1}</p>
              <h3 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-tight">{b.title}</h3>
              <div className="hairline my-6 w-24" />
              <p className="max-w-[62ch] text-bone-50/90">{b.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
