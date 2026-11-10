import Link from "@/components/motion/TransitionLink";
import { nav, site } from "@/lib/site";

export default function Footer() {
  const projects = nav.find((n) => n.label === "Projects")?.children ?? [];
  return (
    <footer className="surface-dark relative overflow-hidden">
      {/* Mist edge so the section above melts in (§4.4). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-forest-950 to-transparent"
      />
      <div className="container-x section relative grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label text-brass-400">Visit</p>
          <address className="mt-4 not-italic">
            {site.address.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            {/* CONFIRM: address to be verified by the client (spec 8.8) */}
            {site.addressNeedsConfirm && site.showConfirm && <span className="label mt-2 block text-sage-300">Address to be confirmed</span>}
          </address>
        </div>
        <div className="md:col-span-3">
          <p className="label text-brass-400">Contact</p>
          <ul className="mt-4 space-y-1">
            <li>
              <a className="body-link" href={site.phoneHref}>
                {site.phone}
              </a>
            </li>
            <li>
              <a className="body-link break-all" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="label text-brass-400">Projects</p>
          <ul className="mt-4 space-y-1">
            {projects.map((c) => (
              <li key={c.href}>
                <Link className="link-draw" href={c.href}>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="label text-brass-400">Follow</p>
          <ul className="mt-4 space-y-1">
            {site.socials.length === 0 && <li className="text-sage-300">Coming soon</li>}
            {site.socials.map((s) => (
              <li key={s.href}>
                <a className="link-draw" href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x relative pb-10">
        <div className="hairline mb-8" />
        <p
          aria-hidden="true"
          className="font-display select-none whitespace-nowrap text-center text-[clamp(2.5rem,10.5vw,10rem)] font-light italic leading-none text-bone-50/90"
        >
          Divine through Design
        </p>
        <div className="label mt-8 flex flex-col justify-between gap-2 text-sage-300 md:flex-row">
          <span>© {new Date().getFullYear()} Aarna Architects</span>
          <span>Hyderabad</span>
        </div>
      </div>
    </footer>
  );
}
