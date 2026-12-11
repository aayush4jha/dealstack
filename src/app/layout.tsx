import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { brand } from "@/lib/brand";

// Mirrors the core dealflow-app: Instrument Sans for UI, Instrument Serif
// for display and headline figures, JetBrains Mono for identifiers. Keeping
// the same type pairing across www and app means a user who signs up on
// www and lands on app does not see a visual seam.
const uiFont = Instrument_Sans({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const displayFont = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const codeFont = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(brand.marketingUrl),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s — ${brand.name}`,
  },
  description: brand.valueProp,
  openGraph: {
    type: "website",
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.valueProp,
    url: brand.marketingUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.valueProp,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${uiFont.variable} ${displayFont.variable} ${codeFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
