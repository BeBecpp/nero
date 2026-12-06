import type { Metadata } from 'next';
import { site } from '@/content/site';

type Img = { url: string; width?: number; height?: number; alt?: string };

/** Default share card: THE SIGNAL poster + wordmark, rendered from existing brand assets. */
export const OG_IMAGE: Img = { url: '/og.jpg', width: 1200, height: 630, alt: 'NERO — Build. Break. Repeat.' };

/**
 * Per-route metadata: canonical URL plus Open Graph / Twitter tags that describe this page,
 * not the homepage. (Child openGraph/twitter objects replace the layout's, so every field is set here.)
 */
export function pageMeta({ title, description, path, image }: { title?: string; description?: string; path: string; image?: Img }): Metadata {
  const t = title ? `${title} — Nero` : site.title;
  const d = description ?? site.description;
  const images = [image ?? OG_IMAGE];
  return {
    ...(title ? { title } : {}),
    description: d,
    alternates: { canonical: path },
    openGraph: { title: t, description: d, url: path, siteName: 'Nero', type: 'website', images },
    twitter: { card: 'summary_large_image', title: t, description: d, images: images.map((i) => i.url), creator: site.x },
  };
}
