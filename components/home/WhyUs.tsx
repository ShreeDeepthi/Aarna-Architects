import type { CSSProperties, ReactNode } from "react";
import PageTitle from "@/components/ui/PageTitle";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const icons: ReactNode[] = [
  // drafting board and pencil
  <svg key="a" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" {...stroke}>
    <rect x="6" y="14" width="40" height="36" />
    <path d="M14 42l8-14 8 8 6-10M44 8l10 10-18 18-12 4 4-12z" />
  </svg>,
  // overlapping circles
  <svg key="b" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" {...stroke}>
    <circle cx="24" cy="24" r="14" />
    <circle cx="40" cy="24" r="14" />
    <circle cx="32" cy="38" r="14" />
  </svg>,
  // compass on a plan
  <svg key="c" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" {...stroke}>
    <rect x="6" y="12" width="52" height="42" />
    <circle cx="32" cy="22" r="3" />
    <path d="M32 25L22 48M32 25l10 23M25 40h14M12 20v26M52 20v26" />
  </svg>,
];

// CLIENT TO APPROVE: a shortened rewrite of the old site's "Why Us" copy so it fits the card layout.
// The claims and the Wright / Le Corbusier references are unchanged; the French fragment is now English.
const cards = [
  {
    title: "Thoughtful professionals",
    body: "The difference between a well-made space and the rest is the time you willingly spend in it. Our experience with a wide variety of materials, and global exposure over two decades, help us find the most appropriate, functional solution for each patron.",
  },
  {
    title: "Customer delight",
    body: "To clap, you need two hands. We work transparently, on a shared, time-bound journey, and take ownership beyond contractual obligations. Four out of every five projects we do are nominated for, or mentioned in, design media and competitions.",
  },
  {
    title: "Space and architect",
    body: "Architects and the spaces they create are the same at the most basic level: we are both space dust. We believe in the personhood of spaces, and when a space chooses us through our patrons, we are obligated to fulfil it in the right spirit.",
  },
];

export default function WhyUs() {
  return (
    <section className="relative overflow-hidden pb-[100px] pt-[60px]">
      <PageTitle
        level={2}
        ghost="WHY US"
        title="Why"
        accent="Us"
        quote="“Architecture is the learned game, correct and magnificent, of forms assembled in the light.” – Le Corbusier"
      />
      <ul className="wrap mt-14 grid gap-7 md:grid-cols-3" data-reveal="list">
        {cards.map((c, i) => (
          <li key={c.title} className="card px-9 py-11 text-center" style={{ "--i": i } as CSSProperties}>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center text-gold-400">{icons[i]}</div>
            <h3 className="font-heading text-[22px] font-medium leading-[1.4] text-ink">{c.title}</h3>
            <p className="mt-4">{c.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
