// Darkube should bind credentials at workload scope. Fail early on an accidental shared binding.
if (process.env.GARMIN_PERSONAL_API_KEY || process.env.GARMIN_PROFILE_ID ||
    process.env.GARMIN_SCHEDULER_ENABLED === "true") {
  console.error("Web startup refused worker-only configuration");
  process.exitCode = 1;
} else {
  await import("./server.js");
}
