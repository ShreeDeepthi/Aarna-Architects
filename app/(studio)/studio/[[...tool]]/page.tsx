"use client";

// Embedded Sanity Studio. Lives in its own route group so it never enters the public bundle.
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
