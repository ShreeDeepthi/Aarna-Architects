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
  "frame-src https://challenges.cloudflare.com",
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
    return [
      r("/projects/dream-ville-apartment-at-hyderabad{/}?", "/projects/dream-ville"),
      r("/projects/biophilic-workspace-hyderabad{/}?", "/projects/biophilic-workspace"),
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
