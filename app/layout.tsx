import type { Metadata, Viewport } from "next";
import { Onest, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Boot } from "@/components/Boot";
import { ConnectionStatus } from "@/components/ConnectionStatus";

/* Runs before paint. Marks scripting as alive so the reveal styles apply, and
   arms a bail-out that force-shows everything if React never hydrates — a
   failed chunk on a bad connection must not leave a blank page. */
const BOOT = `document.documentElement.classList.add('js');
window.__adRevealBail=setTimeout(function(){document.documentElement.classList.add('reveal-bail')},4500);`;

const onest = Onest({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-onest",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const TITLE = "ApneDoctors — The connected operating layer for healthcare";
const DESCRIPTION =
  "ApneDoctors is healthcare infrastructure: one multi-tenant platform connecting patients, doctors, hospitals and pharmacies through a single operating layer.";

export const metadata: Metadata = {
  metadataBase: new URL("https://apnedoctors.in"),
  title: { default: TITLE, template: "%s · ApneDoctors" },
  description: DESCRIPTION,
  applicationName: "ApneDoctors",
  // resolved per page, so every route declares its own canonical
  alternates: { canonical: "./" },
  /* The share card is a static /og.png rather than a generated
     `opengraph-image` route: with trailingSlash on, the extensionless route
     308-redirects and social crawlers drop the card. Regenerate it by
     rendering the same composition and replacing public/og.png. */
  openGraph: {
    type: "website",
    siteName: "ApneDoctors",
    locale: "en_IN",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: TITLE, type: "image/png" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#edf1f2" },
    { media: "(prefers-color-scheme: dark)", color: "#05080e" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${onest.variable} ${plexMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:shadow-lg"
        >
          Skip to content
        </a>
        <Boot />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <ConnectionStatus />
      </body>
    </html>
  );
}
