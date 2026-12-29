// Take only the fields needed by the owner. Keep signup contact details and edit tokens in Supabase.
export type SignupAlert = { source: string, signedUpUtc: string }

export async function notifyOwner({source, signedUpUtc}: SignupAlert) {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.RESEND_FROM_EMAIL?.trim()
  const to = process.env.SIGNUP_ALERT_TO?.trim()
  if (!key && !from && !to) return
  if (!key || !from || !to) {
    console.error('Incomplete signup alert configuration')
    return
  }

  const time = new Date(signedUpUtc).toLocaleString('en-CA', {
    timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short',
  })
  const ref = process.env.SUPABASE_URL?.trim().match(/^https:\/\/([a-z0-9-]+)\.supabase\.co\/?$/)?.[1]
  const dashboard = ref ? 'https://supabase.com/dashboard/project/' + ref + '/editor' : 'https://supabase.com/dashboard'
  const body = JSON.stringify({
    from, to: [to],
    subject: 'New signup — Ontario Construction Brief',
    text: [
      'Someone joined the Bayline Leads waitlist.',
      '', 'Referral source: ' + source, 'Toronto time: ' + time,
      '', 'Open the private waitlist table in Supabase:', dashboard,
    ].join('\n'),
  })
  const id = crypto.randomUUID()
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(4000),
        headers: {
          'Content-Type': 'application/json', Authorization: 'Bearer ' + key, 'Idempotency-Key': id,
        },
        body,
      })
      if (res.ok) return
      if (res.status < 500 && res.status !== 429 && res.status !== 409) break
    } catch {
      // Reuse the same idempotency key if delivery succeeded but the response was lost.
    }
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)))
  }
  console.error('Signup saved but owner notification failed')
}
