import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { BootTerminal } from '@/components/BootTerminal';
import { Footer } from '@/components/Footer';
import { Nav } from '@/components/Nav';

export const metadata: Metadata = {
  metadataBase: new URL('https://nero-azure.vercel.app'),
  title: {
    default: 'Nero_404 — Founder Portfolio',
    template: '%s — Nero_404',
  },
  description:
    'Founder portfolio of Bayarbayasgalan Enkhtulga / BeBe / Nero_404, a high-school builder from Mongolia working across AI products, defensive security, robotics, computer vision, and software systems.',
  keywords: [
    'Nero_404',
    'BeBecpp',
    'Bayarbayasgalan Enkhtulga',
    'Mongolia founder',
    'AI builder',
    'cybersecurity',
    'robotics',
    'portfolio',
  ],
  openGraph: {
    title: 'Nero_404 — Founder Portfolio',
    description: 'AI products, defensive security, robotics, achievements, and a curated project archive from Mongolia.',
    type: 'website',
    url: 'https://nero-azure.vercel.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nero_404 — Founder Portfolio',
    description: 'Projects, achievements, skills, and founder journey by Bayarbayasgalan Enkhtulga.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <BootTerminal />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
