import type { NextConfig } from "next";

// The browser only talks to this Next.js site. Requests to /api/* are
// forwarded to the Express API, so the login cookie stays first-party.
const API_URL = process.env.API_URL || "http://localhost:4000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
