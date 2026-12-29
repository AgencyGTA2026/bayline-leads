export function Logo({ href = '#home' }: { href?: string }) {
  return <a className="logo" href={href}><img src="/favicon.svg" alt="" width="39" height="37"/>Bayline</a>
}

export function Footer({ home }: { home?: string }) {
  return (
    <footer className="frame">
      <Logo href={home}/>
      <span>Bayline Digital Inc. · Whitby, Ontario</span>
      <a className="studio-link" href="https://www.baylinedigital.com/">Visit Bayline Digital <span aria-hidden="true">↗</span></a>
    </footer>
  )
}
