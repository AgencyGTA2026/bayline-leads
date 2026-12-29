'use client'
import Image from 'next/image'
import {useState,useEffect,useRef,type FormEvent} from 'react'
import {Mail, MapPin, FileText, Download, Menu, X, Check, Plus, Trees, Truck, TrafficCone, ChevronRight, HardHat, Search, ClipboardCheck} from 'lucide-react'

const bridgeNotice='https://www.metrolinx.com/en/projects-and-programs/lakeshore-east-line-go-expansion/notices/wilson-road-bridge-construction'
const trades=[
 {name:'Landscape restoration',icon:Trees,copy:'The bridge work includes retaining walls, embankments and final landscaping. Early erosion control and later planting may fall under separate crews.',ask:'Who is pricing slope stabilization, and when will final seeding be quoted?',link:'https://www.ledcor.com/contact-us/subcontractors-forms',action:'Ledcor subcontractor forms'},
 {name:'Materials & haulage',icon:Truck,copy:'Metrolinx lists Olive Avenue as the truck approach and Dean Avenue as part of the exit route. Check haul distance from your yard before pricing deliveries.',ask:'Who buys fill for the embankment and topsoil for the restoration phase?',link:bridgeNotice,action:'Metrolinx truck routes'},
 {name:'Site services',icon:TrafficCone,copy:'Crews will build ramps and relocate utilities before work moves to the bridge deck. The construction notice describes marked or fenced work areas.',ask:'Will the change from foundations to deck work affect fencing or traffic control rentals?',link:bridgeNotice,action:'Metrolinx work notice'}
]
const questions=[
 ['Which parts of Ontario will you cover?', 'The pilot is open to contractors, subcontractors and suppliers across Ontario. The projects in each brief will depend on your trade and the work we find that week. The free sample features Oshawa, Bowmanville and Uxbridge in Durham Region.'],
 ['Where do the project details come from?', 'We review planning applications, construction notices, contract awards and updates from builders. Each sample links to the sources so you can check the details yourself.'],
 ['How is this different from a list of construction tenders?', 'A tender tells you what’s open for bids. We also follow projects in planning and after a contract award. For example, a bridge contractor may still need suppliers for landscaping once the deck is built. Check timing and available work with the project team.'],
 ['How much will it cost?', 'The sample and waitlist are free. We’re considering $79 CAD per month for a weekly report tailored to your trade. You can tell us what you think after joining. No payment details required.'],
 ['What happens when I join?', 'Bayline Digital will save your email to contact you about the Ontario pilot. This is an early interest list. Weekly delivery hasn’t started. You can ask to be removed by replying to any pilot email.']
]
const pdf='/Durham-Trade-Samples.pdf'
function reportEvent(event:string,details:Record<string,string>={}){
 const source=new URLSearchParams(location.search).get('utm_source')||'direct'
 return fetch('/api/interest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,source,...details}),keepalive:true})
}
function count(event:string){reportEvent(event).catch(()=>{})}
function Logo(){return <a className="logo" href="#home"><img src="/favicon.svg" alt="" width="39" height="37"/>Bayline</a>}
export default function Home(){
 const [active,setActive]=useState(0),[menu,setMenu]=useState(false),[state,setState]=useState('new'),[error,setError]=useState(''),[busy,setBusy]=useState(false),[edit,setEdit]=useState('')
 const email=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDialogElement>(null),measured=useRef(false)
 const item=trades[active]
 useEffect(()=>{try{const k='bayline-visit-'+location.search;if(!sessionStorage.getItem(k)){count('visit');sessionStorage.setItem(k,'1')}}catch{count('visit')}
 const obs=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!measured.current){measured.current=true;count('sample');obs.disconnect()}},{threshold:.25})
 obs.observe(document.querySelector('#sample')!);return ()=>obs.disconnect()},[])
 function join(){setMenu(false);setError('');if(state!=='new'){dialog.current?.showModal();return}email.current?.scrollIntoView({block:'center'});email.current?.focus({preventScroll:true})}
 async function submit(e:FormEvent<HTMLFormElement>,survey=false){
  e.preventDefault();if(busy)return
  setError('');setBusy(true)
  const data=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>
  try{
   const result=await reportEvent(survey?'survey':'signup',survey?{...data,editId:edit}:data)
   if(!result.ok)throw new Error()
   if(survey){setState('done')}
   else{const r=await result.json() as {editId:string};setEdit(r.editId);setState('joined');dialog.current?.showModal()}
  }catch{setError('Couldn’t save that. Check your details and try again.')}finally{setBusy(false)}
 }
 const cta=state==='new'?'Join the waitlist':'You’re on the list'
 return <div id="home">
 <header><div className="frame nav"><Logo/><nav id="mainnav" className={menu?'open':''} onClick={()=>setMenu(false)}><a href="#sample">Sample report</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav><button className="btn dark" onClick={join}>{cta}</button><button className="mobile" aria-controls="mainnav" aria-expanded={menu} onClick={()=>setMenu(!menu)} aria-label="Toggle navigation">{menu?<X/>:<Menu/>}</button></div></header>
 <main>
 <section className="frame hero">
 <div className="intro"><div className="kicker"><span className="stripes"/>Construction project leads</div>
 <h1>Know what’s <br/>being built <br/>in <span>Ontario.<svg viewBox="0 0 320 19" preserveAspectRatio="none" aria-hidden="true"><path fill="#fbb91a" d="M1 11Q110 -6 265 4L318 10 287 11 301 16Q160 7 4 19Z"/></svg></span></h1>
 <p>Find upcoming construction projects that fit your trade. Our weekly brief will show you who’s building, what stage they’re at and when to ask about work.</p>
 {state==='new'?<form method="post" action="/api/interest" onSubmit={e=>submit(e)} className="signup">
 <label><Mail size={21}/><input ref={email} required type="email" aria-label="Work email" name="email" placeholder="Your work email" autoComplete="email" maxLength={254} pattern="[^\s@]+@[^\s@]+\.[^\s@]+"/></label><input name="website" className="trap" aria-hidden tabIndex={-1} autoComplete="off"/>
 <button disabled={busy} className="btn gold">{busy?'Joining…':'Join the waitlist'}</button>
 </form>:<button className="btn dark" onClick={join}><Check size={20}/>{state==='done'?'You’re on the waitlist':'You’re on the list · Add your trade'}</button>}
 {error&&state==='new'&&<p role="alert">{error}</p>}
 <div className="fine">{state==='new'?'Free to join. We’ll email you about the pilot.':'Thanks for your interest in the Ontario pilot.'}</div>
 </div>
 <Image className="art" src="/earthworks.webp" width={1402} height={1122} sizes="(max-width: 800px) min(90vw, 530px), (max-width: 1040px) 47vw, min(51vw, 746px)" alt="Illustration of an excavator and tower crane at an Ontario construction site" preload/>
 </section>
 <section id="sample"><div className="frame sample">
 <div><div className="kicker"><span className="stripes"/>Sample report</div><h2>See it for your trade</h2>
 <p>What does a new rail bridge in Oshawa mean for your crew? Choose a trade to see what to ask about the Wilson Road project.</p>
 <div className="switch">{trades.map(({name,icon:Icon},i)=><button key={name} aria-pressed={i===active} onClick={()=>setActive(i)}><Icon size={23}/>{name}<ChevronRight size={18}/></button>)}</div></div>
 <div className="paper"><div className="issue"><FileText size={19}/> Ontario project brief <time>Dec 26, 2026</time></div>
 <h3>Wilson Road rail bridge</h3><div className="meta"><MapPin size={16}/>Oshawa <b>·</b> Nov 2026 – Sep 2028</div>
 <p>Ledcor and Dragados Canada are delivering the Bowmanville GO extension as Bowmanville Construction Partners. See the <a className="source" href={bridgeNotice} target="_blank" rel="noreferrer">Metrolinx construction notice</a>.</p>
 <div aria-live="polite"><p>{item.copy}</p><strong>What to ask</strong><p>{item.ask}</p><a className="source" href={item.link} target="_blank" rel="noreferrer">{item.action}</a></div>
 <a className="download" href={pdf} target="_blank" rel="noreferrer" onClick={()=>count('pdf')}><Download size={19}/>Open the sample PDF <small>3 pages</small></a></div>
 </div></section>
 <section id="how" className="frame section"><div className="kicker"><span className="stripes"/>How it works</div><h2>From public notices to your inbox</h2>
 <div className="steps">{[[Search,'We track construction projects','We review development applications, contract awards and construction notices across Ontario.'],[HardHat,'We filter for your trade','We flag work for contractors, subcontractors and suppliers, from hauling fill to restoring a site.'],[ClipboardCheck,'You decide who to call','The pilot brief will give you a weekly shortlist with source links and specific questions to ask.']].map(([Icon,title,copy])=>{const Sym=Icon as typeof Search;return <article key={String(title)}><Sym size={34}/><h3>{String(title)}</h3><p>{String(copy)}</p></article>})}</div></section>
 <section id="faq" className="frame section"><div><div className="kicker"><span className="stripes"/>FAQ</div><h2>Common questions</h2></div><div>{questions.map(([q,a])=><details key={q}><summary>{q}<Plus size={20}/></summary><p>{a}</p></details>)}</div></section>
 <div className="band"><div className="frame"><h2>Interested in the Ontario pilot?</h2><button className="btn gold" onClick={join}>{cta}</button></div></div>
 </main>
 <footer className="frame"><Logo/><span>Bayline Digital Inc. · Whitby, Ontario</span><a className="studio-link" href="https://www.baylinedigital.com/">Visit Bayline Digital <span aria-hidden="true">↗</span></a></footer>
 <dialog ref={dialog} aria-labelledby="thanks" onClose={()=>setError('')}><button type="button" aria-label="Close" className="close" onClick={()=>dialog.current?.close()}><X/></button>
 <div className="kicker"><Check size={20}/> Ontario pilot</div><h2 id="thanks">You’re on the list.</h2>
 {state==='done'?<><p>Thanks for the feedback. We’ll contact you when the pilot is ready.</p><button className="btn gold" onClick={()=>dialog.current?.close()}>Done</button></>:<form method="post" action="/api/interest" onSubmit={e=>submit(e,true)}><p>Two optional questions will help us plan the first reports.</p>
 <label htmlFor="trade">What kind of work do you quote?</label><input id="trade" name="trade" placeholder="e.g. Grading and excavation" required pattern=".*\S.*" maxLength={65}/>
 <fieldset><legend>Would you consider $79 CAD/month for a weekly brief tailored to your trade?</legend>
 {['Yes, I’d consider it','I’d need more examples','I’d only use a free version'].map((label,i)=><label className="option" key={label}><input type="radio" name="pilot" required value={['interested','unsure','free_only'][i]}/>{label}</label>)}</fieldset>
 {error&&<p role="alert">{error}</p>}<button className="btn gold" disabled={busy}>{busy?'Saving…':'Save feedback'}</button><button type="button" className="skip" onClick={()=>dialog.current?.close()}>Skip</button><div className="fine">No commitment or payment.</div></form>}
 </dialog></div>
}
