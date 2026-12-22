import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The offline demo build lives in its own folder so it never clashes with the dev server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Embedded Postgres for the offline demo: load from node_modules, don't bundle its WebAssembly.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Keep visited pages in the browser's router cache, so switching between pages is instant.
  experimental: { staleTimes: { dynamic: 60, static: 600 } },
};

export default nextConfig;
