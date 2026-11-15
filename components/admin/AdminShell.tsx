import LogoutButton from "./LogoutButton";

const links = [
  { href: "/admin", label: "Dashboard", id: "home" },
  { href: "/admin/projects", label: "Projects", id: "projects" },
  { href: "/admin/testimonials", label: "Testimonials", id: "testimonials" },
];

/** Frame for every signed-in admin screen. Plain links (full page loads): the admin has no site chrome. */
export default function AdminShell({ title, active, children, actions }: { title: string; active: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f3f3f3] text-body">
      <header className="on-dark bg-slate text-white">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3">
          <span className="font-heading text-[16px] font-semibold tracking-[0.3em]">AARNA ADMIN</span>
          <nav aria-label="Admin" className="flex flex-1 flex-wrap items-center gap-x-1">
            {links.map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={active === l.id ? "page" : undefined}
                className={`inline-flex min-h-11 items-center px-3 font-heading text-[13px] font-medium uppercase tracking-[0.06em] ${active === l.id ? "text-gold-200" : "text-white hover:text-gold-400"}`}
              >
                {l.label}
              </a>
            ))}
            <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-3 font-heading text-[13px] font-medium uppercase tracking-[0.06em] text-white hover:text-gold-400">
              View site<span className="sr-only-x"> (opens in a new tab)</span>
            </a>
          </nav>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-5 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-heading text-[28px] font-medium text-ink">{title}</h1>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}
