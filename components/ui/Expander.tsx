"use client";

import { useId, useState } from "react";

/** Inline "Read more" (spec 8.4.4): no separate page, no "Go Back". Expands over 0.6s. */
export default function Expander({ label = "Read more", children }: { label?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button type="button" className="btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {open ? "Show less" : label}
      </button>
      <div
        id={id}
        inert={!open}
        className="grid transition-[grid-template-rows,opacity] duration-[600ms] ease-[var(--ease-soft)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
      >
        <div className="overflow-hidden">
          <div className="pt-12">{children}</div>
        </div>
      </div>
    </div>
  );
}
