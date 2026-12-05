import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-store" },
        { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
  serverExternalPackages: ["argon2", "@prisma/client"],
  // Shared container builders may report more CPUs than their task limits permit.
  experimental: { cpus: 1, workerThreads: false },
};
export default config;
