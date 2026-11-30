import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { projectOneLine } from "@/content/public-copy";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description = projectOneLine;

export const metadata: Metadata = {
  title: {
    default: "Living Container",
    template: "%s · Living Container",
  },
  description,
  openGraph: {
    title: "Living Container",
    description,
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: "Grog",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f3ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
