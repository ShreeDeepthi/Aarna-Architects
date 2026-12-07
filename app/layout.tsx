import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./motion.css";

// Self-hosted variable fonts (Latin subset), see docs/DECISIONS.md D-011 and D-043.
const raleway = localFont({
  src: [{ path: "./fonts/raleway.woff2", weight: "300 700", style: "normal" }],
  variable: "--font-raleway",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
const openSans = localFont({
  src: [{ path: "./fonts/opensans.woff2", weight: "300 700", style: "normal" }],
  variable: "--font-opensans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
const openSansItalic = localFont({
  src: [{ path: "./fonts/opensans-italic.woff2", weight: "300 400", style: "italic" }],
  variable: "--font-opensans-italic",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});
const mulish = localFont({
  src: [{ path: "./fonts/mulish-900.woff2", weight: "900", style: "normal" }],
  variable: "--font-mulish",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

// Stand-in for Century Gothic (the studio's own lettering) on devices without it, D-078.
const questrial = localFont({
  src: [{ path: "./fonts/questrial.woff2", weight: "400", style: "normal" }],
  variable: "--font-questrial",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aarna-architects.com"),
  title: { default: "Aarna Architects | Divine through Design", template: "%s | Aarna Architects" },
  description:
    "Aarna Architects is an architecture and interior design studio in Hyderabad, founded in 2018 by Ar. Manasa Devabhaktuni.",
};

export const viewport: Viewport = { themeColor: "#595959", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${raleway.variable} ${openSans.variable} ${openSansItalic.variable} ${mulish.variable} ${questrial.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before first paint: `data-fade` keeps the white cover up until the page has loaded (the
            reference site's page-load fade), and `data-motion` arms the scroll reveals. Both are skipped
            for reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.motion='1';d.dataset.fade='load'}}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
