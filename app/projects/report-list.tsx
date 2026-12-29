import { ArrowUpRight } from 'lucide-react'
import { reports, reportPath } from './reports'
import styles from './reports.module.css'

export function ReportList({ exclude }: { exclude?: string }) {
  return (
    <section id="projects" className={`frame section ${styles.directory}`}>
      <div className="kicker"><span className="stripes"/>Project reports</div>
      <h2>{exclude ? 'More Ontario construction projects' : 'Ontario construction projects by city'}</h2>
      <div className={styles.list}>
        {reports.filter(report => report.slug !== exclude).map(report => (
          <a key={report.slug} href={reportPath(report)}>
            <span>{report.city}</span>
            <strong>{report.name}</strong>
            <small>{report.stage}</small>
            <ArrowUpRight aria-hidden="true" size={23}/>
          </a>
        ))}
      </div>
    </section>
  )
}
