import { channels, identity, site, zevqora } from '@/content/site';

/** schema.org graph for the whole site: Person (Nero), Organization (ZEVQORA), WebSite. Country only — no address. */
export function siteGraph() {
  const person = `${site.url}/#person`;
  const org = `${site.url}/#zevqora`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': person,
        name: identity.fullName,
        alternateName: [identity.name, ...identity.aliases],
        url: site.url,
        image: `${site.url}/og.jpg`,
        email: `mailto:${identity.email}`,
        jobTitle: identity.role,
        worksFor: { '@id': org },
        address: { '@type': 'PostalAddress', addressCountry: 'MN' },
        knowsAbout: identity.focus,
        sameAs: channels.map((c) => c.href),
      },
      {
        '@type': 'Organization',
        '@id': org,
        name: zevqora.name,
        slogan: zevqora.tagline,
        url: zevqora.url,
        founder: { '@id': person },
        sameAs: zevqora.channels.filter((c) => c.href !== zevqora.url).map((c) => c.href),
      },
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url: site.url,
        name: site.title,
        author: { '@id': person },
        inLanguage: 'en',
      },
    ],
  };
}
