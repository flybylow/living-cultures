import type { NextConfig } from "next";

/**
 * humanmachine.art
 * Next.js pages live in src/app. Exported, self-contained pages (the Wild Cultures board,
 * the prototypes) are plain static files in public/ and are served from their folder URL.
 */
const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return [
      // short link for the EHIN jury; stays valid when the board becomes a regular project page
      { source: "/ehin", destination: "/projects/wild-cultures/", permanent: false },
      { source: "/wild-cultures", destination: "/projects/wild-cultures/", permanent: false },
      { source: "/prototypes", destination: "/#prototypes", permanent: false },
    ];
  },
  async rewrites() {
    // serve a static page from its bare folder URL; :name excludes dots so real files still serve directly
    return [
      { source: "/projects/:name([^./]+)/", destination: "/projects/:name/index.html" },
      { source: "/prototypes/:name([^./]+)/", destination: "/prototypes/:name/index.html" },
    ];
  },
};

export default nextConfig;
