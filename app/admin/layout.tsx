export const metadata = { title: "Admin", robots: { index: false, follow: false } };

// The admin is a separate area with no site header/footer. Every page inside checks the session itself.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
