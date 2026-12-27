import type { Metadata } from 'next'
import { description, image, siteName, siteSchema, siteUrl, title } from './site'
import './globals.css'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: siteUrl },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName,
    url: siteUrl,
    title,
    description,
    images: [image],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema).replace(/</g, '\\u003c') }} />
        {children}
      </body>
    </html>
  )
}
