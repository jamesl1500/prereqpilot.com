import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  env: {
    // Client components read this flag too; without inlining it they render
    // differently from the server and React reports a hydration error.
    NEXT_ENABLE_OFFICIAL_INSTITUTIONS: process.env.NEXT_ENABLE_OFFICIAL_INSTITUTIONS ?? 'false',
  },
  images: {
    // Institution logos are user/institution-provided URLs on arbitrary domains
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
};

export default nextConfig;
