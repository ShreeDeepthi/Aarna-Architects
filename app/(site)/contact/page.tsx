import type { Metadata } from "next";
import type { CSSProperties } from "react";
import ContactForm from "@/components/contact/ContactForm";
import Media from "@/components/ui/Media";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with Aarna Architects, Banjara Hills, Hyderabad. Residential and commercial architecture and interiors.",
  alternates: { canonical: "/contact" },
};

// Building and road only: with the door number ("#8-2-120/96/bZ") Google drops the pin on the wrong street.
const MAP_QUERY = "Luxor Park, Road No. 2, Banjara Hills, Hyderabad 500034";
const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=16&output=embed`;
const mapsHref =`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Luxor Park, Road No. 2, Banjara Hills, Hyderabad 500034")}`;

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export default function Contact() {
  return (
    <section className="relative overflow-hidden">
      <span aria-hidden="true" className="ghost" data-ghost style={{ top: 130, left: 20, translate: "none", textAlign: "left", width: "auto", "--n": 7 } as CSSProperties}>
        {[..."CONTACT"].map((ch, i) => (
          <span key={i} className="gl" style={{ "--i": i } as CSSProperties}>
            {ch}
          </span>
        ))}
      </span>

      <div className="wrap relative grid items-center gap-16 pb-[100px] pt-[130px] md:grid-cols-2 md:pt-[200px]">
        {/* Image with the overlapping dark info card (reference layout) */}
        <div className="relative pb-6 md:pb-24" data-reveal>
          <div className="relative aspect-[432/486] w-[78%]">
            <Media media={{ kind: "image", alt: "A window flooding a dark room with light, placeholder artwork", tone: 4 }} className="absolute inset-0 [&_img]:grayscale" sizes="432px" />
          </div>
          <div className="on-dark relative -mt-24 ml-auto w-[94%] max-w-[364px] bg-charcoal p-6 text-white sm:p-8 md:absolute md:bottom-0 md:right-0 md:mt-0 md:w-[84%]">
            <div className="flex gap-4">
              <svg width="26" height="26" viewBox="0 0 24 24" className="mt-1 shrink-0 text-gold-400" aria-hidden="true" {...stroke}>
                <path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <div>
                <p className="font-heading text-[20px] font-medium text-white">Aarna Architects</p>
                <address className="not-italic text-[15px] leading-7 text-gray-300">
                  {site.address.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                  {site.addressNeedsConfirm && site.showConfirm && <span className="block text-[13px]">[Address to be confirmed]</span>}
                </address>
                <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-[15px] text-gold-200 underline decoration-gold-400 underline-offset-4 hover:text-white">
                  Get directions<span className="sr-only-x"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              <svg width="26" height="26" viewBox="0 0 24 24" className="mt-1 shrink-0 text-gold-400" aria-hidden="true" {...stroke}>
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
              </svg>
              <div>
                <p className="font-heading text-[20px] font-medium text-white">Phone</p>
                <a className="inline-flex min-h-11 items-center text-[15px] text-gold-200 hover:text-white" href={site.phoneHref}>
                  {site.phone}
                </a>
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              <svg width="26" height="26" viewBox="0 0 24 24" className="mt-1 shrink-0 text-gold-400" aria-hidden="true" {...stroke}>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
              <div>
                <p className="font-heading text-[20px] font-medium text-white">Email</p>
                <a className="inline-flex min-h-11 items-center text-[14px] text-gold-200 hover:text-white sm:text-[15px]" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </div>
            </div>
            {/* CLIENT TO APPROVE: wording of the career-queries note */}
            <p className="mt-6 text-[15px] leading-7 text-gray-300">For career enquiries, please write to the email address above.</p>
          </div>
        </div>

        <div className="relative" data-reveal style={{ "--d": "0.1s" } as CSSProperties}>
          <h1 className="title">
            Start a <span className="accent">conversation</span>
          </h1>
          <p className="mb-8 mt-3">Tell us about your project and we will be in touch.</p>
          <ContactForm />
        </div>
      </div>

      {/* Map across the full width at the end of the page (spec 8.8). Lazy-loaded so it never slows the first paint. */}
      <div className="relative h-[320px] w-full bg-snow md:h-[450px]" data-reveal>
        <iframe
          title="Map showing the Aarna Architects studio at Luxor Park, Banjara Hills, Hyderabad"
          src={mapEmbed}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  );
}
