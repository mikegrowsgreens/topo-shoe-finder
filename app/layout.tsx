import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: "Topo Athletic Shoe Finder",
  description:
    "Six questions. 20 Topo shoes scored against your answers. Your top 3 matches, with full specs, in about a minute.",
  openGraph: {
    title: "Topo Athletic Shoe Finder",
    description: "Six questions, 20 shoes scored, your top 3 Topo matches.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body className="min-h-screen antialiased">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-LCRF7SMS2P"
          strategy="afterInteractive"
        />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-LCRF7SMS2P');`}
        </Script>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <header className="flex h-[57px] items-center border-b border-stone-200 bg-stone-50 px-4 md:h-[65px]">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
            <Link href="/finder" aria-label="Topo Athletic Shoe Finder home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/topo-logo-horizontal.jpg"
                alt="Topo Athletic"
                className="h-8 w-auto mix-blend-multiply md:h-10"
              />
            </Link>
            <span className="whitespace-nowrap rounded-md border border-woodland px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-woodland">
              Shoe Finder
            </span>
          </div>
        </header>
        <main id="main-content">{children}</main>
        <Script
          src="https://mikegrowsgreens.com/frame.js"
          data-theme="light"
          data-include="/finder"
          strategy="afterInteractive"
        />
        <footer className="mt-6 border-t border-stone-200 bg-stone-100 px-4 py-6">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center text-sm text-ink-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/topo-logo-stacked.jpeg"
              alt="Topo Athletic"
              className="h-12 w-auto opacity-70 mix-blend-multiply"
            />
            <p>&copy; {new Date().getFullYear()} Topo Athletic. All rights reserved.</p>
            <a
              href="https://www.topoathletic.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blaze-deep underline underline-offset-2 hover:text-blaze-dark"
            >
              topoathletic.com
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
