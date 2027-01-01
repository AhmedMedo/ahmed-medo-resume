import type { Metadata, Viewport } from "next";
import { profile } from "@/lib/data/resume";
import { INTRO_SEEN_KEY } from "@/lib/intro-seen";
import "./globals.css";

const title = `${profile.name} | ${profile.title} · Medo FM`;

export const metadata: Metadata = {
  title,
  description: profile.summary,
  openGraph: { title, description: profile.summary, type: "website" },
};

export const viewport: Viewport = { themeColor: "#100f0e" };

// Runs before the first paint, so returning visitors never see the intro flash.
const hideSeenIntro = `try{if(localStorage.getItem(${JSON.stringify(INTRO_SEEN_KEY)})!==null)document.documentElement.dataset.intro="seen"}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script below may add data-intro before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: hideSeenIntro }} />
        {/* The intro covers the page until JavaScript closes it. */}
        <noscript>
          <style>{"#shutter{display:none}"}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
