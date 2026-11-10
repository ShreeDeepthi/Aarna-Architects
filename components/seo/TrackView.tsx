"use client";

import { useEffect } from "react";
import { track } from "@/lib/motion";

/** Fires a Plausible custom event once when the page mounts (e.g. project_view). No-op without analytics. */
export default function TrackView({ event, props }: { event: string; props?: Record<string, string> }) {
  useEffect(() => {
    track(event, props);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, JSON.stringify(props)]);
  return null;
}
