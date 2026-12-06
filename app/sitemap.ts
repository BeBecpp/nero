import type { MetadataRoute } from 'next';
import { lab } from '@/content/lab';
import { projects } from '@/content/projects';
import { site } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/work', '/story', '/lab', '/security', '/proof', '/experience', '/contact', ...projects.map((p) => `/work/${p.slug}`), ...lab.map((x) => `/lab/${x.slug}`)];
  return paths.map((p) => ({ url: new URL(p, site.url).toString() }));
}
