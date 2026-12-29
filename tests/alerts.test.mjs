import {test} from 'node:test'
import assert from 'node:assert/strict'
import {save, parseEntry} from '../lib/interest.ts'
import {notifyOwner} from '../lib/signup-alert.ts'

const now = '2026-12-25T21:00:00Z'
const alert = {source:'bayline_home', signedUpUtc:now}
function configure(t) {
  const previous = process.env
  t.after(()=>{process.env=previous})
  process.env = {
    SUPABASE_URL:'https://test.supabase.co', SUPABASE_SECRET_KEY:'db-fixture',
    RESEND_FROM_EMAIL:'studio@example.com', SIGNUP_ALERT_TO:'owner@example.com',
    RESEND_API_KEY:'mail-fixture', NODE_ENV:'production', VERCEL:'1',
  }
}

test('only a new row produces an alert and only the timestamp is returned from Supabase', async t=>{
  configure(t)
  const signup = parseEntry({event:'signup',email:'new@example.com',source:'Bayline_Home'})
  let writes = 0
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    assert.equal(url.href,'https://test.supabase.co/rest/v1/waitlist?on_conflict=email&select=signed_up_utc')
    assert.equal(options.headers.Prefer,'resolution=ignore-duplicates,return=representation')
    assert.deepEqual(JSON.parse(options.body),{email:signup.email,source:signup.source,edit_id:signup.token})
    return Response.json(writes++ === 0 ? [{signed_up_utc:now}] : [])
  })
  assert.deepEqual(await save(signup),alert)
  assert.equal(await save(signup),undefined)
})

test('no notification for surveys or analytics', async t=>{
  configure(t)
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(url.pathname,'/rest/v1/rpc/bayline_interest')
    return new Response(null,{status:204})
  })
  for (const event of ['survey','visit','sample','pdf']) {
    assert.equal(await save(parseEntry({event,trade:'Grading',pilot:'unsure',editId:crypto.randomUUID()})),undefined)
  }
})

test('Resend sends only to the owner, omits private signup fields and reuses the retry key', async t=>{
  configure(t)
  const calls=[]
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    calls.push({url,options})
    return new Response(null,{status:calls.length===1?503:200})
  })
  await notifyOwner({...alert,email:'private@example.com',token:'private-id',trade:'Excavation',pilot:'free_only'})
  assert.equal(calls.length,2)
  const {url,options}=calls[0]
  assert.equal(url,'https://api.resend.com/emails')
  assert.equal(options.redirect,'error')
  assert.equal(options.headers.Authorization,'Bearer mail-fixture')
  assert.ok(options.headers['Idempotency-Key'])
  assert.equal(options.headers['Idempotency-Key'],calls[1].options.headers['Idempotency-Key'])
  assert.equal(options.body,calls[1].options.body)
  const message=JSON.parse(options.body)
  assert.deepEqual(message.to,['owner@example.com'])
  assert.equal(message.subject,'New signup — Ontario Construction Brief')
  assert.match(message.text,/bayline_home/)
  assert.match(message.text,/Toronto time/)
  assert.doesNotMatch(options.body,/private@example|private-id|Excavation|free_only|db-fixture|mail-fixture/)
})

test('a rejected alert logs only a fixed message and never rejects a saved signup', async t=>{
  configure(t)
  const log=t.mock.method(console,'error',()=>{})
  const send=t.mock.method(globalThis,'fetch',async()=>new Response('sensitive details',{status:403}))
  await notifyOwner(alert)
  assert.equal(send.mock.callCount(),1)
  assert.deepEqual(log.mock.calls[0].arguments,['Signup saved but owner notification failed'])
  delete process.env.RESEND_API_KEY
  delete process.env.SIGNUP_ALERT_TO
  delete process.env.RESEND_FROM_EMAIL
  await notifyOwner(alert)
  assert.equal(send.mock.callCount(),1)
})
