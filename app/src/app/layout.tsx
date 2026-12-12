import type { Metadata } from "next";
import { Readex_Pro, IBM_Plex_Mono, IBM_Plex_Serif } from "next/font/google";
import "./globals.css";

const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-readex",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const plexSerif = IBM_Plex_Serif({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-plex-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Signit · Post-Signature Contract Intelligence",
  description: "Post-signature bilingual contract intelligence by Signit — demo workspace for Sawari Managed Services (Legal, Procurement, and CFO teams).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${readexPro.variable} ${plexMono.variable} ${plexSerif.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
