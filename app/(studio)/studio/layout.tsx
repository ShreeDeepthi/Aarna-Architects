export const metadata = { title: "Studio", robots: { index: false, follow: false } };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div style={{ position: "fixed", inset: 0, background: "#fff" }}>{children}</div>;
}
