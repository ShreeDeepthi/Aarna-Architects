import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

// CSP: Next injects inline bootstrap scripts, so script-src needs 'unsafe-inline' until we
// move to nonces (see docs/DECISIONS.md D-004). Everything else is locked to known origins.
const siteCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://plausible.io https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://image.mux.com",
  "media-src 'self' blob: https://stream.mux.com https://cdn.sanity.io",
  "font-src 'self'",
  "connect-src 'self' https://plausible.io https://stream.mux.com https://*.mux.com https://inferred.litix.io",
  "frame-src https://challenges.cloudflare.com https://www.google.com https://maps.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

// The embedded Studio needs a looser policy (sanity.io APIs, websockets, eval-free but inline).
const studioCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data: https:",
  "connect-src 'self' https://*.sanity.io wss://*.sanity.io https://*.api.sanity.io",
  "frame-src 'self' https://*.sanity.io",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
].join("; ");

const common = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(), // a stray lockfile exists in the user's home dir
  experimental: { optimizePackageImports: ["gsap"] },
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async headers() {
    return [
      { source: "/studio/:path*", headers: [...common, { key: "Content-Security-Policy", value: studioCsp }] },
      {
        source: "/((?!studio).*)",
        headers: [...common, { key: "Content-Security-Policy", value: siteCsp }],
      },
    ];
  },
  // §11 — old URLs (trailing-slash variants are normalised by Next, but we list both forms).
  async redirects() {
    // Spec 11 says 301 explicitly (`permanent: true` would emit 308).
    const r = (source: string, destination: string) => ({ source, destination, statusCode: 301 as const });
    // Every other old project address (found in the Internet Archive copy of the old site) -> its new page.
    const oldProjects: Record<string, string> = {
      "apartment-at-cosmosmadhapur-hyderabad": "apartment-at-madhapur",
      "apartment-at-hitech-city-hyderabad": "apartment-at-cosmos-hitech-city",
      "apartment-at-my-home-vihanga-hyderabad": "apartment-at-my-home-vihanga",
      "apartment-at-the-peak-hyderabad": "apartment-at-the-peak",
      "atri-consultancy-corporate-office-hyderabad": "atri-consultancy",
      "dsr-the-first-hyderabad": "dsr-the-first",
      "e-thames-business-school-hyderabad": "e-thames-business-school",
      "elemmentz-hyderabad": "elemmentz",
      "farmhouse-at-shankarpalli-hyderabad": "home-in-a-mango-orchard",
      "guest-house-at-tirumala-andhra-pradesh": "guest-house-at-tirumala",
      "jenugudu-mysore-independent-multi-user-residence": "jenugudu",
      "kurage-advertising-and-media-house-bengaluru": "kurage",
      "kushi-bangalore-independent-single-family-residence": "kushi",
      "rose-school-rotary-own-school-education-program-hyderabad": "rose-school",
      "the-atelier-architecture-design-studio-hyderabad": "the-atelier",
      "tile-box-hyderabad": "tile-box",
      "villa-a-at-north-star-allura-kokapet-hyderabad": "villa-14-north-star-allura",
      "villa-b-at-north-star-allura-kokapet-hyderabad": "villa-29-north-star-allura",
      "villa-at-jabel-ali-dubai": "villa-at-jabel-ali",
      "villa-at-jubilee-hills-hyderabad": "villa-at-jubilee-hills",
      "villa-at-myspace-courtyard-hyderabad": "villa-at-myspace-courtyard",
      "villa-at-sainikpuri-secunderabad": "villa-at-sainikpuri",
      "villa-residence-at-oorjita-istana-hyderabad": "villa-residence-at-oorjita-istana",
    };
    const oldSections: Array<[string, string]> = [
      ["/about-us", "/about"],
      ["/our-team", "/about/team"],
      ["/residential", "/projects/residential"],
      ["/commercial", "/projects/commercial"],
      ["/upcoming-projects", "/projects/ongoing"],
      ["/client-testimonials", "/testimonials"],
    ];
    return [
      ...Object.entries(oldProjects).map(([from, to]) => r(`/projects/${from}{/}?`, `/projects/${to}`)),
      ...oldSections.map(([from, to]) => r(`${from}{/}?`, to)),
      // Villa at Madinaguda was removed from the site (D-103): its old addresses go to the project list.
      r("/projects/villa-at-madinaguda-hyderabad{/}?", "/projects"),
      r("/projects/villa-at-madinaguda{/}?", "/projects"),
      r("/projects/dream-ville-apartment-at-hyderabad{/}?", "/projects/dream-ville"),
      // Renamed 2026-12-04: the addresses these two pages had on this site.
      r("/projects/apartment-at-cosmos-madhapur{/}?", "/projects/apartment-at-madhapur"),
      r("/projects/apartment-at-kondapur{/}?", "/projects/apartment-at-cosmos-hitech-city"),
      r("/projects/villa-a-north-star-allura{/}?", "/projects/villa-14-north-star-allura"),
      r("/projects/villa-b-north-star-allura{/}?", "/projects/villa-29-north-star-allura"),
      r("/projects/biophilic-workspace-hyderabad{/}?", "/projects/atri-consultancy"),
      r(
        "/projects/woxsen-fine-dining-curated-dining-experience-hyderabad{/}?",
        "/projects/woxsen-curated-dining",
      ),
      r("/projects/apartment-at-hillridge-springs-hyderabad{/}?", "/projects/hillridge-springs-apartment"),
      r("/awards-honours{/}?", "/recognitions/awards"),
      r("/contacts{/}?", "/contact"),
      r("/blog", "/"),
      r("/blog/:path*", "/"),
    ];
  },
};

export default withAnalyzer(nextConfig);
