import {after} from 'next/server'
import {notifyOwner} from '@/lib/signup-alert'
import {parseEntry,save} from '@/lib/interest'
export const runtime = 'nodejs'

export async function POST(req:Request) {
  const invalid = () => Response.json({error:'Check your information and try again.'},{status:400})
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json' ||
      req.headers.get('sec-fetch-site') === 'cross-site' ||
      Number(req.headers.get('content-length')) > 4096) return invalid()
  try {
    const raw = await req.text()
    if (raw.length > 1500) return invalid()
    const entry = parseEntry(JSON.parse(raw))
    if (!entry) return invalid()
    const signup = await save(entry)
    if (signup) after(() => notifyOwner(signup))
    // A duplicate receives an unused token so a stranger cannot edit an earlier signup.
    return Response.json(entry.action === 'signup' ? { ok:true,editId:entry.token } : { ok:true })
  } catch (e) {
    if (e instanceof SyntaxError) return invalid()
    return Response.json({error:'Please try again in a moment.'},{status:503})
  }
}
