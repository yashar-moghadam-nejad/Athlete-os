import type { NextConfig } from "next";
const config: NextConfig = { output: "standalone", poweredByHeader: false, serverExternalPackages: ["argon2", "@prisma/client"] };
export default config;
