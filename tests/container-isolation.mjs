import assert from "node:assert/strict";
import { readFileSync, readdirSync, accessSync, constants } from "node:fs";
const role = process.argv[2];
const ownUid = role === "web" ? 1000 : 1001;
assert.equal(process.getuid(), ownUid);
const processes = readdirSync("/proc").filter(pid => /^\d+$/.test(pid)).flatMap(pid => {
  try {
    const status = readFileSync(`/proc/${pid}/status`, "utf8");
    const uid = Number(status.match(/^Uid:\s+(\d+)/m)?.[1]);
    const cmd = readFileSync(`/proc/${pid}/cmdline`, "utf8");
    return [{ pid, uid, cmd, status }];
  } catch { return []; }
});
const web = processes.find(p => p.uid === 1000 && p.cmd.includes("web-start.mjs"));
const worker = processes.find(p => p.uid === 1001 && p.cmd.includes("garmin-sync.mjs"));
assert.ok(web, "web process exists");
assert.ok(worker, "worker process exists");
const own = role === "web" ? web : worker;
const other = role === "web" ? worker : web;
const env = readFileSync(`/proc/${own.pid}/environ`, "utf8");
assert.ok(!env.includes(role === "web" ? "synthetic-garmin-key" : "synthetic-auth-secret"));
assert.throws(() => readFileSync(`/proc/${other.pid}/environ`));
assert.throws(() => readFileSync("/proc/1/environ"));
assert.match(own.status, /^CapEff:\s+0+$/m);
assert.match(own.status, /^NoNewPrivs:\s+1$/m);
for (const path of ["/app/single-container-start.mjs", "/app/container-start.mjs", "/app/operator/scripts/garmin-sync.mjs"]) {
  assert.throws(() => accessSync(path, constants.W_OK));
}
console.log(`${role} process isolation passed`);
