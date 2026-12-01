import type { NextConfig } from "next";
import os from "os";

/** LAN IPs so phone/tablet can load JS when using the Network URL in dev. */
function getLanHosts(): string[] {
  const hosts = new Set<string>();
  for (const interfaces of Object.values(os.networkInterfaces())) {
    for (const iface of interfaces ?? []) {
      if (iface.family === "IPv4" && !iface.internal) {
        hosts.add(iface.address);
      }
    }
  }
  return [...hosts];
}

const nextConfig: NextConfig = {
  trailingSlash: true,   // keep /prototypes/<name>/ so sketches' relative ../shell.css resolve
  allowedDevOrigins: getLanHosts(),
  async rewrites() {
    // Serve a sketch from its bare folder URL (/prototypes/<name> or /<name>/).
    // :name excludes dots so real files (shell.css, main.js, README.md) still serve directly.
    return [
      { source: "/prototypes/:name([^./]+)/", destination: "/prototypes/:name/index.html" },
      { source: "/prototypes/:name([^./]+)", destination: "/prototypes/:name/index.html" },
    ];
  },
};

export default nextConfig;
