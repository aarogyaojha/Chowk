import { readdir, access, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

const projects = [];
for (const root of ["apps", "packages"]) {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = join(root, entry.name);
    if (!(await exists(join(dir, "tsconfig.json")))) continue;
    const pkg = JSON.parse(await readFile(join(dir, "package.json"), "utf8"));
    projects.push({ name: pkg.name ?? dir, dir });
  }
}

let failed = false;
for (const project of projects) {
  console.log(`Typechecking ${project.name}`);
  const result = spawnSync("pnpm", ["exec", "tsc", "--noEmit", "-p", project.dir], {
    stdio: "inherit",
  });
  if (result.status !== 0) failed = true;
}
console.log(`Checked packages: ${projects.map(({ name }) => name).join(", ")}`);
if (failed) process.exitCode = 1;
