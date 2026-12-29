import type { Metadata } from "next";
import { Italiana } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const logoFont = localFont({
  src: "../fonts/RARLogo-Regular.otf",
  weight: "400",
  style: "normal",
  variable: "--font-logo",
  display: "block",
  adjustFontFallback: false,
});

const logoFallbackFont = Italiana({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-logo-fallback",
  display: "swap",
});

const interDisplay = localFont({
  variable: "--font-display",
  display: "swap",
  src: [
    { path: "../fonts/InterDisplay-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/InterDisplay-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/InterDisplay-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../fonts/InterDisplay-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/InterDisplay-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/InterDisplay-ExtraBold.woff2", weight: "800", style: "normal" },
  ],
});

const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../fonts/Inter-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Inter-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Inter-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/Inter-Bold.woff2", weight: "700", style: "normal" },
  ],
});

/**
 * The public origin. Social previews need absolute URLs; without this Next resolves them against
 * localhost and warns at build time. Set NEXT_PUBLIC_SITE_URL in the environment before launch.
 */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "R A R Properties — Dubai real estate: homes, offices, villas and hot deals",
  description:
    "R A R Properties is a Dubai real estate agency. Explore residential, commercial, warehouse and villa listings, current hot deals, book a visit and talk to a consultant.",
  /* The RAR mark (house and RR monogram, from rarproperties.ae). app/favicon.ico carries the same
     mark at 16/32/48 for browsers that ask for /favicon.ico. */
  icons: {
    icon: [
      { url: "/brand/icon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "R A R Properties — Dubai real estate",
    description:
      "Homes, offices, warehouses and villas across Dubai, current hot deals, and a consultant to walk you through them.",
    images: [{ url: "/seo/og-image.png", width: 3600, height: 2013 }],
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${interDisplay.variable} ${inter.variable} ${logoFont.variable} ${logoFallbackFont.variable} antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `if('scrollRestoration' in history){history.scrollRestoration='manual';}var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if((n&&n.type==='reload')||!location.hash){if(n&&n.type==='reload'&&location.hash){history.replaceState(null,'',location.pathname+location.search);}window.scrollTo(0,0);}`,
          }}
        />
      </head>
      <body className="min-h-full">
        {children}
      </body>
    </html>
  );
}
