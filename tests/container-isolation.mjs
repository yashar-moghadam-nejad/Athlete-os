import assert from "node:assert/strict";
import { readFileSync, readdirSync, accessSync, constants } from "node:fs";
const role = process.argv[2];
const ownUid = role === "web" ? 1000 : 1001;
assert.equal(process.getuid(), ownUid);
const processes = readdirSync("/proc").filter(pid => /^\d+$/.test(pid)).flatMap(pid => {
  try {
    const status = readFileSync(`/proc/${pid}/status`, "utf8");
    const uid = Number(status.match(/^Uid:\s+(\d+)/m)?.[1]);
    let cmd = "";
    try { cmd = readFileSync(`/proc/${pid}/cmdline`, "utf8"); } catch {}
    return [{ pid, uid, cmd, status }];
  } catch { return []; }
});
const web = processes.find(p => p.uid === 1000 && p.pid !== String(process.pid));
const worker = processes.find(p => p.uid === 1001 && p.pid !== String(process.pid));
assert.ok(web, "web process exists");
if (role === "worker") assert.ok(worker, "worker process exists");
const own = role === "web" ? web : worker;
const other = role === "web" ? worker : web;
const env = readFileSync(`/proc/${own.pid}/environ`, "utf8");
assert.ok(!env.includes(role === "web" ? "synthetic-garmin-key" : "synthetic-auth-secret"));
if (other) assert.throws(() => readFileSync(`/proc/${other.pid}/environ`));
assert.throws(() => readFileSync("/proc/1/environ"));
assert.match(own.status, /^CapEff:\s+0+$/m);
assert.match(own.status, /^NoNewPrivs:\s+1$/m);
for (const path of ["/app/single-container-start.mjs", "/app/container-start.mjs", "/app/operator/scripts/garmin-sync.mjs"]) {
  assert.throws(() => accessSync(path, constants.W_OK));
}
for (const path of ["/opt/athlete-admin/admin.mjs", "/opt/athlete-admin/package.json", "/opt/athlete-admin/prisma/schema.prisma", "/opt/athlete-admin/node_modules/prisma/build/index.js"]) {
  assert.throws(() => accessSync(path, constants.R_OK), { code: "EACCES" });
  assert.throws(() => accessSync(path, constants.W_OK), { code: "EACCES" });
}
assert.throws(() => readdirSync("/opt/athlete-admin"), { code: "EACCES" });
console.log(`${role} process isolation passed`);
