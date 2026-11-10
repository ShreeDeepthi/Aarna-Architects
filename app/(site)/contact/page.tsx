import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import PageHero from "@/components/ui/PageHero";
import Sprig from "@/components/ui/Sprig";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with Aarna Architects, Banjara Hills, Hyderabad. Residential and commercial architecture and interiors.",
  alternates: { canonical: "/contact" },
};

const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Luxor Park, Road No. 2, Banjara Hills, Hyderabad 500034")}`;

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let us design your <em className="italic">next space</em></>} />
      <section className="surface-light relative overflow-hidden">
        <Sprig kind="olive" seed={8} className="absolute -left-4 bottom-8 hidden h-[360px] w-[180px] opacity-70 xl:block" />
        <div className="container-x section grid gap-16 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-5">
            <div data-reveal="fade">
              <p className="label opacity-70">Visit</p>
              <address className="mt-3 not-italic">
                {site.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              {site.addressNeedsConfirm && site.showConfirm && <p className="label mt-2 opacity-70">[Address to be confirmed]</p>}
            </div>
            <div data-reveal="fade">
              <p className="label opacity-70">Call or write</p>
              <p className="mt-3">
                <a className="body-link" href={site.phoneHref}>
                  {site.phone}
                </a>
              </p>
              <p>
                <a className="body-link break-all" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </p>
              {/* CLIENT TO APPROVE: wording of the career-queries note */}
              <p className="mt-4 max-w-[40ch] opacity-80">For career enquiries, please write to the email address above.</p>
            </div>
            <div data-reveal="fade">
              <p className="label opacity-70">Follow</p>
              <ul className="mt-3 flex gap-6">
                {site.socials.length === 0 && <li className="opacity-80">Social profiles coming soon</li>}
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a className="link-draw" href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {/* Replacement for the removed image: a styled map card (client may prefer a 10s dappled-light loop). */}
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="surface-dark group relative block overflow-hidden p-8"
              data-reveal="fade"
              data-cursor="view"
            >
              <div className="dappled" aria-hidden="true" />
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(var(--hairline) 1px, transparent 1px), linear-gradient(90deg, var(--hairline) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                }}
              />
              <p className="label relative text-brass-400">Banjara Hills, Hyderabad</p>
              <p className="font-display relative mt-6 text-3xl font-light">Get directions</p>
              <p className="label relative mt-4 flex items-center gap-3 transition-transform duration-[700ms] group-hover:translate-x-2">
                Open in Maps <span aria-hidden="true">→</span>
                <span className="sr-only-x"> (opens in a new tab)</span>
              </p>
            </a>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="sr-only-x">Enquiry form</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
