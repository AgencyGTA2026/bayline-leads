import type {SignupAlert} from './signup-alert'

export type Entry =
  | { action:'signup', source:string, email:string, token:string }
  | { action:'survey', trade:string, pilot:string, token:string }
  | { action:'visit'|'sample'|'pdf', source:string }

export function parseEntry(data: Record<string,unknown>): Entry | null {
  if (!data || data.website) return null
  const source = typeof data.source === 'string' && /^[a-z0-9_-]{1,35}$/i.test(data.source)
    ? data.source.toLowerCase() : 'direct'
  const action = data.event
  if (action === 'visit' || action === 'sample' || action === 'pdf') return { action, source }
  if (action === 'signup' && typeof data.email === 'string') {
    const email = data.email.trim().toLowerCase()
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
    return { action, source, email, token: crypto.randomUUID() }
  }
  if (action === 'survey' && typeof data.trade === 'string' &&
      data.trade.trim() && data.trade.length <= 65 &&
      typeof data.pilot === 'string' && ['interested','unsure','free_only'].includes(data.pilot) &&
      typeof data.editId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.editId)) {
    return { action, trade: data.trade.trim(), pilot: data.pilot, token: data.editId }
  }
  return null
}

// SQLite is for local development or a single Node server with a persistent volume.
export async function saveLocal(entry: Entry, path: string) {
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(path)
  try {
    db.exec(`PRAGMA busy_timeout = 3000;
      CREATE TABLE IF NOT EXISTS waitlist (
        email TEXT PRIMARY KEY, signed_up_utc TEXT DEFAULT CURRENT_TIMESTAMP,
        source TEXT NOT NULL, trade TEXT, pilot_79_cad TEXT, edit_id TEXT UNIQUE);
      CREATE TABLE IF NOT EXISTS activity (
        day TEXT DEFAULT CURRENT_DATE, source TEXT, event TEXT, count INTEGER DEFAULT 1,
        PRIMARY KEY (day, source, event));`)
    if (entry.action === 'signup') {
      db.prepare('INSERT OR IGNORE INTO waitlist(email,source,edit_id) VALUES(?,?,?)')
        .run(entry.email, entry.source, entry.token)
    } else if (entry.action === 'survey') {
      db.prepare('UPDATE waitlist SET trade=?,pilot_79_cad=?,edit_id=NULL WHERE edit_id=?')
        .run(entry.trade, entry.pilot, entry.token)
    } else {
      db.prepare('INSERT INTO activity(source,event) VALUES(?,?) ON CONFLICT(day,source,event) DO UPDATE SET count=count+1')
        .run(entry.source, entry.action)
    }
  } finally { db.close() }
}

export async function save(entry:Entry): Promise<SignupAlert | void> {
  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SECRET_KEY?.trim()
  const dbPath = process.env.BAYLINE_SQLITE_PATH?.trim()
  if (dbPath) {
    const { isAbsolute } = await import('node:path')
    if (url || key || process.env.VERCEL || !isAbsolute(dbPath)) throw new Error('Invalid database configuration')
    return saveLocal(entry,dbPath)
  }
  if (!url && !key && process.env.NODE_ENV === 'development' && !process.env.VERCEL) {
    const { mkdirSync } = await import('node:fs')
    mkdirSync('.local',{recursive:true})
    return saveLocal(entry,'.local/leads.sqlite')
  }
  if (!url || !key || !url.startsWith('https://')) throw new Error('Missing server database configuration')
  // Let the email primary key decide which concurrent request owns the alert.
  // PostgREST returns only the inserted timestamp, or [] on a duplicate.
  const signup = entry.action === 'signup'
  const endpoint = signup
    ? '/rest/v1/waitlist?on_conflict=email&select=signed_up_utc'
    : '/rest/v1/rpc/bayline_interest'
  const headers: Record<string,string> = {'Content-Type':'application/json',apikey:key}
  if (signup) headers.Prefer = 'resolution=ignore-duplicates,return=representation'
  const res = await fetch(new URL(endpoint,url), {
    method:'POST', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(8000),
    headers,
    body:JSON.stringify(signup
      ? {email:entry.email, source:entry.source, edit_id:entry.token}
      : {payload:entry})
  })
  if (!res.ok) throw new Error('Database write failed')
  if (signup) {
    const rows = await res.json()
    if (rows.length === 1) return {source:entry.source, signedUpUtc:rows[0].signed_up_utc}
  }
}
