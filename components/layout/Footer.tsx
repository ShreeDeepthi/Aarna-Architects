import { site } from "@/lib/site";
import Wordmark from "./Wordmark";

/** Centred, minimal footer as on the reference: logo, contact line, copyright. */
export default function Footer() {
  return (
    <footer className="border-t border-line bg-white pb-24 pt-14 text-center md:pb-14">
      <div className="wrap">
        <div className="inline-block text-ink">
          <Wordmark />
        </div>
        <address className="mt-6 not-italic text-[15px] leading-7">
          {site.address.join(" ")}
          {/* CONFIRM: address to be verified by the client (spec 8.8) */}
          {site.addressNeedsConfirm && site.showConfirm && <span className="block text-[13px]">[Address to be confirmed]</span>}
        </address>
        <p className="mt-2 text-[15px]">
          <a className="body-link inline-block py-2" href={site.phoneHref}>
            {site.phone}
          </a>
          <span aria-hidden="true"> &nbsp;·&nbsp; </span>
          <a className="body-link inline-block py-2" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </p>
        {site.socials.length > 0 && (
          <ul className="mt-5 flex justify-center gap-6">
            {site.socials.map((s) => (
              <li key={s.href}>
                <a className="body-link" href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-[14px] text-[#767676]">Copyright © {new Date().getFullYear()} Aarna Architects. All Rights Reserved.</p>
        {/* Small admin sign-in tick. A plain link: the admin sits outside the site's page transitions. */}
        <a
          href="/admin"
          aria-label="Admin sign-in"
          title="Admin"
          className="mx-auto mt-2 inline-flex h-11 w-11 items-center justify-center text-[#767676] opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="m8 12 3 3 5-6" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
