export const siteUrl = 'https://leads.baylinedigital.com/'
export const siteName = 'Bayline Leads'
export const title = 'Construction Leads in Durham Region, Ontario | Bayline'
export const description = 'Track construction projects in Durham Region, Ontario. See who’s building, when to quote and what to ask. Read a free sample and join the pilot waitlist.'
export const image = {
  url: new URL('/earthworks.webp', siteUrl).href,
  width: 1402,
  height: 1122,
  alt: 'Illustration of an excavator and tower crane at an Ontario construction site',
}

export const siteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  url: siteUrl,
  name: siteName,
  description,
  inLanguage: 'en-CA',
  publisher: {
    '@type': 'Organization',
    name: 'Bayline Digital Inc.',
    url: 'https://www.baylinedigital.com/',
  },
  spatialCoverage: {
    '@type': 'AdministrativeArea',
    name: 'Durham Region, Ontario, Canada',
  },
  hasPart: {
    '@type': 'DigitalDocument',
    name: 'Durham construction brief – trade samples',
    url: new URL('/Durham-Trade-Samples.pdf', siteUrl).href,
    encodingFormat: 'application/pdf',
  },
}
