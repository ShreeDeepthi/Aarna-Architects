import Analytics from "@/components/layout/Analytics";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import ScrollProgress from "@/components/layout/ScrollProgress";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Cursor from "@/components/motion/Cursor";
import Preloader from "@/components/motion/Preloader";
import TransitionProvider from "@/components/motion/TransitionProvider";
import JsonLd from "@/components/seo/JsonLd";
import { site } from "@/lib/site";

/** Everything that wraps a public page. Shared by the (site) layout and the root 404. */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <TransitionProvider>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: site.name,
          description: "Architecture and interior design studio in Hyderabad.",
          url: "https://aarna-architects.com",
          telephone: site.phone,
          email: site.email,
          slogan: site.tagline,
          foundingDate: "2018",
          founder: { "@type": "Person", name: "Manasa Devabhaktuni", jobTitle: "Principal Architect" },
          address: {
            "@type": "PostalAddress",
            streetAddress: "#8-2-120/96/bZ, First Floor, Luxor Park, Road No. 2, Banjara Hills",
            addressLocality: "Hyderabad",
            postalCode: "500034",
            addressCountry: "IN",
          },
          areaServed: "Hyderabad, India",
          knowsAbout: ["Architecture", "Interior design", "Residential design", "Commercial design"],
          sameAs: site.socials.map((s) => s.href),
        }}
      />
      <a href="#main" className="skip-link label">
        Skip to content
      </a>
      <Preloader />
      <SmoothScroll />
      <ScrollProgress />
      <Cursor />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Analytics />
    </TransitionProvider>
  );
}
