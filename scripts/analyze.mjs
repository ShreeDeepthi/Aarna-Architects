// Cross-platform `ANALYZE=true next build` (npm scripts with inline env vars fail on Windows).
import { spawnSync } from "node:child_process";

const r = spawnSync("pnpm", ["exec", "next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, ANALYZE: "true" },
});
process.exit(r.status ?? 1);
