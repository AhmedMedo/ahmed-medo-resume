import type { Metadata, Viewport } from "next";
import { profile } from "@/lib/data/resume";
import "./globals.css";

const title = `${profile.name} | ${profile.title} · Medo FM`;

export const metadata: Metadata = {
  title,
  description: profile.summary,
  openGraph: { title, description: profile.summary, type: "website" },
};

export const viewport: Viewport = { themeColor: "#100f0e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* The intro covers the page until JavaScript closes it. */}
        <noscript>
          <style>{"#shutter{display:none}"}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
