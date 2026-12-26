import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {parseEntry,saveLocal,save} from '../lib/interest.ts'

test('rejects invalid submissions and discards invalid tracking values',()=>{
  assert.equal(parseEntry({event:'signup',email:'notanemail'}),null)
  assert.equal(parseEntry({event:'signup',email:'me@example.com',website:'bot'}),null)
  assert.equal(parseEntry({event:'survey',trade:'lawns',pilot:'bad',editId:crypto.randomUUID()}),null)
  assert.equal(parseEntry({event:'visit',source:'me@example.com'}).source,'direct')
})
test('signup, deduplication, one-time price survey and attribution',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'bayline-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path=join(dir,'test.db')
  const data={event:'signup',email:' Test@Example.com ',source:'Supply_Counter'}
  const first=parseEntry(data), repeat=parseEntry({...data,source:'direct'})
  const respond=(entry,pilot)=>parseEntry({event:'survey',trade:'Grading',pilot,editId:entry.token})
  for (const entry of [first,repeat,respond(repeat,'unsure'),respond(first,'interested'),respond(first,'free_only')]) {
    await saveLocal(entry,path)
  }
  for(const event of ['visit','sample','pdf','pdf']) await saveLocal(parseEntry({event}),path)
  const db=new DatabaseSync(path)
  t.after(()=>db.close())
  const rows=db.prepare('select * from waitlist').all()
  assert.equal(rows.length,1)
  assert.equal(rows[0].email,'test@example.com')
  assert.equal(rows[0].source,'supply_counter')
  assert.equal(rows[0].trade,'Grading')
  assert.equal(rows[0].pilot_79_cad,'interested')
  assert.equal(rows[0].edit_id,null)
  assert.equal(db.prepare("select count from activity where event='pdf'").get().count,2)
})
test('production rejects missing configuration and calls only the configured RPC',async t=>{
  const old=process.env
  process.env={NODE_ENV:'production'}
  t.after(()=>{process.env=old})
  const event=parseEntry({event:'visit'})
  await assert.rejects(save(event),/configuration/)
  process.env.SUPABASE_URL='https://demo.example.com'
  process.env.SUPABASE_SECRET_KEY='dummy-test-key'
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    assert.equal(url.href,'https://demo.example.com/rest/v1/rpc/bayline_interest')
    assert.equal(options.method,'POST')
    assert.equal(options.redirect,'error')
    assert.equal(options.cache,'no-store')
    assert.equal(options.headers.apikey,'dummy-test-key')
    assert.deepEqual(JSON.parse(options.body),{payload:event})
    return new Response(null,{status:204})
  })
  await save(event)
})
test('Vercel requires both settings and reports a failed RPC without exposing its response',async t=>{
  const old=process.env
  process.env={NODE_ENV:'production',VERCEL:'1'}
  t.after(()=>{process.env=old})
  const rpc=t.mock.method(globalThis,'fetch',async()=>new Response('private database error',{status:403}))
  const signup=parseEntry({event:'signup',email:'qa@example.com'})
  process.env.SUPABASE_URL='https://demo.example.com'
  await assert.rejects(save(signup),/configuration/)
  process.env.SUPABASE_SECRET_KEY='dummy-test-key'
  delete process.env.SUPABASE_URL
  await assert.rejects(save(signup),/configuration/)
  process.env.SUPABASE_URL='http://demo.example.com'
  await assert.rejects(save(signup),/configuration/)
  assert.equal(rpc.mock.callCount(),0)
  process.env.SUPABASE_URL='https://demo.example.com'
  await assert.rejects(save(signup),{message:'Database write failed'})
  assert.equal(rpc.mock.callCount(),1)
})
test('persistent production mode works on a single host and is refused on Vercel',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'bayline-prod-'))
  const old=process.env
  const path=join(dir,'private.sqlite')
  process.env={NODE_ENV:'production',BAYLINE_SQLITE_PATH:path}
  t.after(()=>{process.env=old;rmSync(dir,{recursive:true,force:true})})
  const entry=parseEntry({event:'signup',email:'sample@example.com'})
  await save(entry)
  const db=new DatabaseSync(path)
  assert.equal(db.prepare('select count(*) as n from waitlist').get().n,1)
  db.close()
  process.env.VERCEL='1'
  await assert.rejects(save(entry),/configuration/)
})
