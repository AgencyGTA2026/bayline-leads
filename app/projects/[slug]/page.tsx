import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, MapPin } from 'lucide-react'
import { Footer, Logo } from '../../brand'
import { image, siteName, siteSchema, siteUrl } from '../../site'
import { reports, reportPath } from '../reports'
import { ReportList } from '../report-list'
import styles from '../reports.module.css'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return reports.map(({ slug }) => ({ slug }))
}

async function findReport({ params }: Props) {
  const { slug } = await params
  return reports.find(report => report.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const report = await findReport(props)
  const url = new URL(reportPath(report), siteUrl).href
  const { title, summary: description } = report
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article', locale: 'en_CA', siteName, title, description, url,
      modifiedTime: report.reviewed, images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function ReportPage(props: Props) {
  const report = await findReport(props)
  const { city, name, reviewed, summary, stage, team, scope, timing, trades, sources } = report
  const signup = '/?utm_source=report_' + city.toLowerCase() + '#waitlist'
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: name,
    description: summary,
    mainEntityOfPage: new URL(reportPath(report), siteUrl).href,
    inLanguage: 'en-CA',
    author: siteSchema.publisher,
    publisher: siteSchema.publisher,
    dateModified: reviewed,
    spatialCoverage: { '@type': 'City', name: city + ', Ontario, Canada' },
    citation: sources.map(source => source.url),
  }
  const date = new Date(reviewed).toLocaleDateString('en-CA', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <header><div className={`frame nav ${styles.header}`}>
        <Logo href="/"/>
        <a className="btn dark" href={signup}>Join the waitlist</a>
      </div></header>
      <main>
        <article>
          <div className={`frame ${styles.intro}`}>
            <div>
              <a className={styles.back} href="/#projects"><ArrowLeft size={17}/>All Ontario projects</a>
              <div className="kicker"><span className="stripes"/>{city} construction report</div>
              <h1>{name}</h1>
              <p>{summary}</p>
            </div>
            <aside className={styles.facts}>
              <div><MapPin size={19}/> {city}, Ontario</div>
              <dl>
                <dt>Project stage</dt><dd>{stage}</dd>
                <dt>Team to follow</dt><dd>{team}</dd>
                <dt>Reviewed by Bayline Digital</dt><dd><time dateTime={reviewed}>{date}</time></dd>
              </dl>
            </aside>
          </div>
          <div className={styles.context}>
            <div className={`frame ${styles.columns}`}>
              <section><h2>What’s planned</h2><p>{scope}</p></section>
              <section><h2>When to follow up</h2><p>{timing}</p></section>
            </div>
          </div>
          <section className={`frame section ${styles.trades}`}>
            <div className="kicker"><span className="stripes"/>Trade notes</div>
            <h2>Questions before you quote</h2>
            <p>These are leads to investigate. Confirm availability and deadlines with the project team.</p>
            <div className={styles.columns}>
              {trades.map(trade => (
                <section className="paper" key={trade.name}>
                  <h3>{trade.name}</h3>
                  <p>{trade.note}</p>
                  <strong>What to ask</strong>
                  <p>{trade.question}</p>
                </section>
              ))}
            </div>
            <div className={styles.sources}>
              <h3>Official sources</h3>
              {sources.map(({label, url}) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={16}/></a>
              ))}
            </div>
          </section>
        </article>
        <div className="band"><div className="frame">
          <h2>Get Ontario leads for your trade</h2>
          <a className="btn gold" href={signup}>Join the waitlist</a>
        </div></div>
        <ReportList exclude={report.slug}/>
      </main>
      <Footer home="/"/>
    </>
  )
}
