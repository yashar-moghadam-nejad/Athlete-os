// Assemble the installed, lockfile-pinned administrative dependency closure.
import { cpSync, existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, basename } from "node:path";

const source = "/app";
const destination = "/admin-bundle";
const lock = JSON.parse(readFileSync(join(source, "package-lock.json"), "utf8"));
const roots = ["prisma", "@prisma/client", "argon2", "zod", "pg", "@garmin/fitsdk", "fflate"];
const installed = new Set();

function locate(parent, name) {
  let directory = parent;
  while (true) {
    if (basename(directory) !== "node_modules") {
      const key = join(directory, "node_modules", name);
      if (lock.packages[key] && existsSync(join(source, key, "package.json"))) return key;
    }
    if (!directory || directory === ".") return undefined;
    directory = dirname(directory);
  }
}

function include(parent, name, optional = false) {
  const key = locate(parent, name);
  if (!key) {
    if (optional) return;
    throw new Error("Missing locked operator dependency: " + name);
  }
  if (installed.has(key)) return;
  installed.add(key);
  const entry = lock.packages[key];
  const pkg = JSON.parse(readFileSync(join(source, key, "package.json"), "utf8"));
  if (pkg.version !== entry.version || entry.link) throw new Error("Unexpected operator package: " + key);
  // Nested dependencies are copied separately at their original resolution paths.
  cpSync(join(source, key), join(destination, key), {
    recursive: true, verbatimSymlinks: true,
    filter: path => basename(path) !== "node_modules",
  });
  const optionalDependencies = entry.optionalDependencies ?? {};
  for (const dep of Object.keys(entry.dependencies ?? {})) {
    include(key, dep, Object.hasOwn(optionalDependencies, dep));
  }
  for (const dep of Object.keys(optionalDependencies)) include(key, dep, true);
  for (const dep of Object.keys(entry.peerDependencies ?? {})) {
    // Optional peers such as TypeScript are not necessary for the plain schema/JS scripts.
    if (!entry.peerDependenciesMeta?.[dep]?.optional) include(key, dep);
  }
}

mkdirSync(destination, { recursive: true });
for (const name of roots) include("", name);
const dependencies = Object.fromEntries(roots.map(name => [name, lock.packages["node_modules/" + name].version]));
writeFileSync(join(destination, "package.json"), JSON.stringify({
  name: "athlete-os-admin", private: true, version: lock.packages[""].version, dependencies,
}, null, 2));
cpSync(join(source, "node_modules/.prisma/client"), join(destination, "node_modules/.prisma/client"), { recursive: true });
cpSync(join(source, "prisma"), join(destination, "prisma"), { recursive: true });
mkdirSync(join(destination, "node_modules/.bin"), { recursive: true });
symlinkSync("../prisma/build/index.js", join(destination, "node_modules/.bin/prisma"));
mkdirSync(join(destination, "scripts"), { recursive: true });
for (const name of ["provision-users.mjs", "provision-viewer.mjs", "reset-password.mjs", "check-db.mjs", "runtime-grants.sql", "audit-provider-shape.mjs", "provider-shape-collect.mjs", "provider-archive-coverage.mjs"]) {
  cpSync(join(source, "scripts", name), join(destination, "scripts", name));
}
mkdirSync(join(destination, "src/lib"), { recursive: true });
cpSync(join(source, "src/lib/identity.mjs"), join(destination, "src/lib/identity.mjs"));
mkdirSync(join(destination, "src/features/garmin"), { recursive: true });
for(const name of ["provider-shape.mjs","provider-shape-contract.mjs","sleep-qualifiers.mjs","adapters.mjs","client.mjs"])cpSync(join(source,"src/features/garmin",name),join(destination,"src/features/garmin",name));
cpSync(join(source, "scripts/admin.mjs"), join(destination, "admin.mjs"));
console.log("Packaged " + installed.size + " locked administrative packages.");
