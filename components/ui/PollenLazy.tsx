"use client";

import dynamic from "next/dynamic";

// Loaded after hydration so the canvas code never touches the initial bundle (spec 12).
const Pollen = dynamic(() => import("./Pollen"), { ssr: false });

export default function PollenLazy({ count }: { count?: number }) {
  return <Pollen count={count} />;
}
