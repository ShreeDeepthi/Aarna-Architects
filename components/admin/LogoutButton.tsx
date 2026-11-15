"use client";

export default function LogoutButton() {
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center border border-white/40 px-4 font-heading text-[12px] font-semibold uppercase tracking-[0.06em] text-white hover:bg-white hover:text-ink"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.href = "/admin/login";
      }}
    >
      Sign out
    </button>
  );
}
