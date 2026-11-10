import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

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
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
