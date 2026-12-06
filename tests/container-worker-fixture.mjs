import { supervise } from "/app/container-start.mjs";
await supervise({
  workerScript: "/tmp/synthetic-worker.mjs",
  schedulerEnabled: true,
  workerUid: 1001,
  workerGid: 1001,
  workerEnv: { PATH: process.env.PATH, NODE_ENV: "production", GARMIN_PERSONAL_API_KEY: "synthetic-garmin-key" },
});
