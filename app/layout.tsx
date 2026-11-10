import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./motion.css";

// Self-hosted variable fonts (Latin subset), see docs/DECISIONS.md D-011.
const display = localFont({
  src: [
    { path: "./fonts/cormorant.woff2", weight: "300 400", style: "normal" },
    { path: "./fonts/cormorant-italic.woff2", weight: "300 400", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
const sans = localFont({
  src: [{ path: "./fonts/jost.woff2", weight: "300 400", style: "normal" }],
  variable: "--font-jost",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aarna-architects.com"),
  title: { default: "Aarna Architects — Divine through Design", template: "%s · Aarna Architects" },
  description:
    "Aarna Architects is an architecture and interior design studio in Hyderabad, founded in 2018 by Ar. Manasa Devabhaktuni.",
};

export const viewport: Viewport = { themeColor: "#0b1a14", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: first-visit preloader flag, motion flag (hides [data-reveal] until
            GSAP has split/armed it; removed by Motion, or after a 6s safety net). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;" +
              "if(!r){d.dataset.motion='1';if(!sessionStorage.getItem('aarna-seen')){d.dataset.preload='1';d.dataset.veil='covered'}}}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
