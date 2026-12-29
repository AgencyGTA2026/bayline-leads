import { reports, reportPath } from './projects/reports'
import type { MetadataRoute } from 'next'
import { siteUrl } from './site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    ...reports.map(report => ({
      url: new URL(reportPath(report), siteUrl).href,
      lastModified: report.reviewed,
    })),
  ]
}
