import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import '@/styles/tokens.css';
import '@/styles/site.css';
import '@/styles/social.css';
import { Footer } from '@/components/site/Footer';
import { Nav } from '@/components/site/Nav';
import { RevealObserver } from '@/components/site/RevealObserver';
import { Terminal } from '@/components/site/Terminal';
import { site } from '@/content/site';
import { siteGraph } from '@/lib/jsonld';
import { OG_IMAGE } from '@/lib/meta';

const display = localFont({ src: './fonts/bricolage-grotesque-latin-standard.woff2', variable: '--f-display', weight: '200 800', display: 'swap', preload: true });
const body = localFont({ src: './fonts/geist-variable.woff2', variable: '--f-body', weight: '100 900', display: 'swap', preload: true });
const mono = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-400.woff2', weight: '400' },
    { path: './fonts/ibm-plex-mono-500.woff2', weight: '500' },
  ],
  variable: '--f-mono',
  display: 'swap',
  preload: false,
});
const mongolian = localFont({ src: './fonts/noto-sans-mongolian-400.woff2', variable: '--f-mn', weight: '400', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s — Nero' },
  description: site.description,
  openGraph: { title: site.title, description: site.description, type: 'website', url: site.url, siteName: 'Nero', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description, images: [OG_IMAGE.url], creator: site.x },
  authors: [{ name: site.fullName, url: site.url }],
  icons: { icon: '/brand/nero-mark.svg' },
};

export const viewport: Viewport = { themeColor: '#0b0b0d', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${mongolian.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph()).replace(/</g, '\\u003c') }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Terminal />
        <RevealObserver />
      </body>
    </html>
  );
}
