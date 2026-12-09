import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { prototypes, site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://humanmachine.art"),
  title: { default: `${site.name} · ${site.artist}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { title: `${site.name} · ${site.artist}`, description: site.description, type: "website" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0a09" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <header className="top">
            <Link href="/" className="brand">
              <b>{site.artist}</b>
              <span>{site.name}</span>
            </Link>
            <nav aria-label="Primary">
              <Link href="/projects/">Projects</Link>
              <Link href="/#prototypes">Prototypes</Link>
            </nav>
          </header>
          <main>{children}</main>
          <footer>
            <div id="prototypes" className="foot-protos">
              <span>Prototypes</span>
              {prototypes.map((s) => (
                <a key={s.slug} href={`/prototypes/${s.slug}/`}>{s.name}</a>
              ))}
            </div>
            <div>© {site.artist} · {site.name}</div>
          </footer>
        </div>
      </body>
    </html>
  );
}
