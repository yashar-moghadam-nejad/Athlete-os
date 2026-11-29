import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["argon2", "@prisma/client"],
  // Shared container builders may report more CPUs than their task limits permit.
  experimental: { cpus: 1, workerThreads: false },
};
export default config;
