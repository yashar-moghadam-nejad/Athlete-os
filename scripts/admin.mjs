import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const commands = {
  migrate: ["node_modules/prisma/build/index.js", "migrate", "deploy", "--schema", join(root, "prisma/schema.prisma")],
  status: ["node_modules/prisma/build/index.js", "migrate", "status", "--schema", join(root, "prisma/schema.prisma")],
  "check-db": ["scripts/check-db.mjs"],
  "audit-provider-shape": ["scripts/audit-provider-shape.mjs", "--confirm-local-audit"],
  provision: ["scripts/provision-users.mjs"],
  "provision-viewer": ["scripts/provision-viewer.mjs"],
  "reset-password": ["scripts/reset-password.mjs"],
};
const command = process.argv[2];
if (process.getuid?.() !== 0 || process.argv.length !== 3 || !Object.hasOwn(commands, command)) {
  console.error("Root operator only. Commands: " + Object.keys(commands).join(", "));
  process.exitCode = 1;
} else {
  // A scoped deployment must provide its owner/migration connection for this invocation.
  const scoped = process.env.WEB_DATABASE_URL || process.env.WORKER_DATABASE_URL;
  const database = process.env.OPERATOR_DATABASE_URL || (!scoped ? process.env.DATABASE_URL : undefined);
  if (!database) {
    console.error("Supply an authorized OPERATOR_DATABASE_URL via the trusted terminal.");
    process.exitCode = 1;
  } else {
    const [script, ...args] = commands[command];
    const result = spawnSync(process.execPath, [join(root, script), ...args], {
      cwd: root,
      stdio: "inherit",
      env: {
        DATABASE_URL: database, PATH: "/usr/local/bin:/usr/bin:/bin",
        HOME: root, NODE_ENV: "production", TZ: "Asia/Tehran",
        CHECKPOINT_DISABLE: "1", PRISMA_HIDE_UPDATE_MESSAGE: "1",
      },
    });
    if (result.error) console.error("Operator command could not start.");
    process.exitCode = result.status ?? 1;
  }
}
