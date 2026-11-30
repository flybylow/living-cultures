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
  allowedDevOrigins: getLanHosts(),
};

export default nextConfig;
