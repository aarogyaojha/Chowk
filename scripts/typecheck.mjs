import { readdir, access } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

async function hasTsConfig(dir) {
  try {
    await access(join(dir, "tsconfig.json"));
    return true;
  } catch {
    return false;
  }
}
for (const root of ["apps", "packages"]) {
  let entries = [];
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch {
    continue;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = join(root, entry.name);
    if (!(await hasTsConfig(dir))) continue;
    const result = spawnSync("pnpm", ["exec", "tsc", "--noEmit", "-p", dir], { stdio: "inherit" });
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}
