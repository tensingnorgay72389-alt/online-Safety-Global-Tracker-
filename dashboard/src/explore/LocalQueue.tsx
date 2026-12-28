// @ts-nocheck
import {useEffect,useState} from 'react'
import {places,instruments,people} from './model'
const fields={title:'Title',issuer:'Issuer or authority',date:'Original action date',deadline:'Deadline, if applicable',stage:'Stage or legal status',lens:'Policy lens',sector:'Sectors',issue:'Issues'}
async function call(command){
 const response=await fetch('/private-intake',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-Review-Client':'local-v1'},body:JSON.stringify(command)})
 const data=await response.json()
 if(!data.ok)throw Error(data.error)
 return data.result
}
function Market({value,onChange}){
 return <label>Market<select aria-label="Market" value={value} onChange={e=>onChange(e.target.value)}>
 <option value="">Unassigned</option>{places.map(([id,name])=><option key={id} value={id}>{name}</option>)}
 </select></label>
}
export default function Inbox(){
 const [queue,setQueue]=useState([]),[row,setRow]=useState(null),[draft,setDraft]=useState({})
 const [batch,setBatch]=useState(''),[receipts,setReceipts]=useState([]),[materialVerified,confirmMaterial]=useState(false),[responseVerified,confirmResponse]=useState(false)
 const [busy,setBusy]=useState(false),[message,say]=useState(''),[verified,verify]=useState(false)
 const [url,setURL]=useState(''),[note,setNote]=useState(''),[market,setMarket]=useState(''),[retry,setRetry]=useState('')
 const [query,search]=useState(''),[status,filter]=useState('')
 const current=row?.status
 const closed=['approved','rejected'].includes(current)
 const suggest=row?.suggestion,source=row?.source
 const available=source?.status==='retrieved'
 const matches=Object.entries(row?.matches||{})
 const agent=row?.agent,material=agent?.material
 const priorEvidence=row?.relatedEvidence?.prior,responseEvidence=row?.relatedEvidence?.response
 const fresh=()=>{setURL('');setNote('');setMarket('');setRetry('');setRow(null);setDraft({});verify(false);confirmMaterial(false);confirmResponse(false);say('')}
 const change=(k,v)=>{setDraft(prev=>({...prev,[k]:v,...(k==='market'?{instrument:'',person:''}:{})}));verify(false);confirmMaterial(false);confirmResponse(false)}
 async function refresh(){setQueue(await call({action:'list'}))}
 useEffect(()=>{refresh().catch(e=>say(e.message))},[])
 async function importBatch(){
  if(busy)return
  setBusy(true);say('Validating agent proposals…');setReceipts([])
  try{const v=await call({action:'import_batch',batch:JSON.parse(batch)});setReceipts(v.receipts);setBatch('');await refresh();say('Batch processed locally. No automatic publishing, retrieval or alerts.')}
  catch(e){say(e.message||'Invalid batch')}finally{setBusy(false)}
 }
 async function act(action,id=row?.id){
  if(busy)return
  setBusy(true);say(['add','retry','retrieve_prior','retrieve_response'].includes(action)?'Checking the source and matching existing records…':'')
  try{
   const v=await call({action,id,revision:row?.revision,fields:draft,verified,materialVerified,responseVerified,...(action==='add'?{market,url,note}:action==='retry'?{url:retry}:{})})
   if(action==='export'){
    const blob=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}))
    const link=document.createElement('a');link.href=blob;link.download='staged-signal-'+v.id+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(blob),2000)
    say('Staged JSON exported without private notes or source text.');return
   }
   setRow(v);setDraft(v.fields);setRetry(v.url);verify(false);confirmMaterial(false);confirmResponse(false)
   if(action==='add'){setURL('');setNote('');setMarket('')}
   say(v.reused?'Already queued. Existing record opened. New input was not saved.':action==='get'?'':v.status==='duplicate'?'Duplicate match · approval blocked.':'Saved locally · '+v.status)
   await refresh()
  }catch(e){say(e.message||'The local queue could not be reached.')}
  finally{setBusy(false)}
 }
 const visible=queue.filter(x=>(!status||x.status===status)&&[x.title,x.market,x.id].join(' ').toLowerCase().includes(query.toLowerCase()))
 return <section className="privateQueue">
  <style>{`
  .privateQueue{color:#00225a;overflow-wrap:anywhere}
  .privateQueue .splitInbox{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(255px,1fr);gap:22px;align-items:start}
  .privateQueue .box{margin:0;min-width:0;padding:22px}
  .privateQueue .box h2{margin-top:0;font-size:23px}
  .privateQueue .overline{font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0052D9;font-size:12px}
  .privateQueue .choices{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
  .privateQueue .reviewFields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:16px 0}
  .privateQueue label{min-width:0;display:block;margin:12px 0}
  .privateQueue .reviewFields label{margin:0}
  .privateQueue :is(input,textarea,select){display:block;width:100%;min-width:0;max-width:100%;margin-top:6px;font-size:16px;box-sizing:border-box}
  .privateQueue textarea{height:116px;resize:vertical}
  .privateQueue .affirm input{width:auto;display:inline;margin-right:8px}
  .privateQueue .evidence{border-radius:12px;background:#e9fafd;padding:14px 16px;margin:12px 0}
  .privateQueue .warn{background:#ffece4}
  .privateQueue .excerpt{max-height:190px;overflow:auto;white-space:pre-wrap;font-size:14px;line-height:1.55}
  .privateQueue .candidate{display:block;width:100%;border-radius:10px;text-align:left;margin:9px 0;white-space:normal;overflow-wrap:anywhere;padding:12px}
  .privateQueue .candidate[aria-pressed=true]{background:#e0ecff;color:#00225a}
  .privateQueue .candidate small{display:block;margin-bottom:5px;color:inherit}
  .privateQueue .feedback{display:block;min-height:1.5em;font-weight:600;color:#0052d9;margin:8px 0}
  .privateQueue .queueList{max-height:630px;overflow:auto}
  .privateQueue details{margin:12px 0}
  @media(max-width:790px){.privateQueue .splitInbox,.privateQueue .reviewFields{grid-template-columns:minmax(0,1fr)}.privateQueue .box{padding:16px}}
  `}</style>
  <p>Private queue on this computer · No automatic publishing or alerts. Records are stored in a restricted, unencrypted local database. Avoid confidential data and signed links.</p>
  <div className="feedback" role="status">{message}</div>
  <div className="splitInbox">
  {!row?<div><form autoComplete="off" className="box" onSubmit={e=>{e.preventDefault();act('add')}}>
    <span className="overline">New candidate</span><h2>Submit a source or short update</h2>
    <label>Public source URL<input value={url} maxLength={2048} placeholder="https://" inputMode="url" onChange={e=>setURL(e.target.value)}/></label>
    <small>Submitting a URL requests the public page and its access rules. HTML, plain text and bounded text PDFs are supported. Scans and oversized PDFs require manual review. Notes stay local.</small>
    <label>Private note<textarea autoComplete="off" spellCheck={false} value={note} maxLength={5000} placeholder="What changed? Include an official reference if known." onChange={e=>setNote(e.target.value)}/></label>
    <Market value={market} onChange={setMarket}/>
    <p>Any market is welcome. A note can be saved without a URL. Approval requires a checked primary source.</p>
    <button className="primary" disabled={busy||!(url.trim()||note.trim())}>{busy?'Working…':'Save to private inbox'}</button>
  </form><section className="box" style={{marginTop:16}}>
    <span className="overline">AI / structured intake</span><h2>Import agent-proposed signals</h2>
    <p>Paste a policy-signal-batch-v1 JSON batch from Helios, Hermes or another assistant (up to 20 public-source signals). Fields are suggestions only; no network request or model billing occurs on import.</p>
    <label>Signal batch JSON<textarea value={batch} onChange={e=>setBatch(e.target.value)} spellCheck={false} maxLength={240000} placeholder='{"schema":"policy-signal-batch-v1","producer":"Hermes","signals":[...]}'/></label>
    <button className="primary" disabled={busy||!batch.trim()} onClick={importBatch}>Import proposals</button>
    {receipts.length>0&&<div className="evidence"><strong>Import results · {receipts.length}</strong>{receipts.map((r,i)=><div key={i}><p>{r.disposition} · {r.title}</p>{Object.entries(r.matches||{}).map(([id,why])=><small key={id} style={{display:'block'}}>{why} · {id}</small>)}{r.id&&<button disabled={busy} onClick={()=>act('get',r.id)}>Open candidate</button>}</div>)}</div>}
  </section></div>:<article className="box">
    <span className="overline">{current} · revision {row.revision}</span>
    <h2>{row.fields.title||'Review candidate'}</h2>
    <div className="choices"><button disabled={busy} onClick={fresh}>New submission</button>{current==='approved'&&<button className="primary" disabled={busy} onClick={()=>act('export')}>Export staged JSON</button>}</div>
    <small>Observed {row.observed} · {row.window}</small>
    {matches.length>0&&<div className="evidence warn"><strong>Duplicate review</strong>{matches.map(([id,label])=><p key={id}>{label} · {id}</p>)}<small>Existing records are preserved. No new alert.</small></div>}
    {agent&&<div className="evidence"><strong>Agent proposal · {agent.producer}</strong><p>Public evidence locator: {agent.citationLocator||'not supplied'}</p>{agent.actorName&&<p>Proposed actor · {agent.actorName}{agent.actorRole?' · '+agent.actorRole:''}</p>}{agent.legalRef&&<p>Legal reference · {agent.legalRef}</p>}{agent.responseURL&&<p>Government response source · <a href={agent.responseURL} target="_blank" rel="noopener noreferrer">Review public response</a>{agent.responseLocator?' · '+agent.responseLocator:''}</p>}{material&&<><p><strong>Proposed material change · {material.dimension}</strong></p><p>Previous: {material.before}</p><p>Proposed: {material.after}</p><p>Predecessor: {material.prior} · <a href={material.priorURL} target="_blank" rel="noopener noreferrer">Review prior source</a></p><small>{row.lineage?'Predecessor matched; verify both sources and the actual change.':'Prior lineage unresolved; approval blocked.'}</small></>}</div>}
    {agent&&[['prior',material?.priorURL,priorEvidence],['response',agent.responseURL,responseEvidence]].filter(([,url])=>url).map(([kind,url,evidence])=><div key={kind} className={'evidence '+(evidence?.status==='retrieved'?'':'warn')}>
     <strong>{kind==='prior'?'Predecessor':'Government response'} evidence · {evidence?.status||'not retrieved'}</strong>
     <p><a href={url} target="_blank" rel="noopener noreferrer">Original public source</a></p>
     {evidence?.reason&&<small>{evidence.reason}</small>}
     {evidence?.status==='retrieved'&&<details><summary>Retrieved excerpt · untrusted text</summary><p className="excerpt">{evidence.text}</p><small>SHA-256 · {evidence.digest}</small></details>}
     {!closed&&<button disabled={busy} onClick={()=>act('retrieve_'+kind)}>Retrieve {kind==='prior'?'predecessor':'government response'} evidence</button>}
    </div>)}
    {row.note&&<details><summary>Private note</summary><p>{row.note}</p></details>}
    <div className={'evidence '+(available?'':'warn')}>
      <strong>Source · {source.status}</strong>
      {source.reason&&<p>{source.reason}</p>}
      {suggest.citation&&<p>{suggest.citation}</p>}
      {source.final&&source.final!==row.url&&<small>Submitted URL · {row.url}</small>}
      {available&&<details><summary>Source excerpt · untrusted text</summary><p className="excerpt">{source.text}</p>{source.truncated&&<small>Excerpt shortened</small>}<small>SHA-256 · {source.digest}</small></details>}
      <p>{suggest.basis} · {suggest.confidence}</p>
      <small>{suggest.dateBasis} · Market suggestion {suggest.marketHint||'unknown'} · {suggest.highPriority?'High priority gaming lead':'Review required'}</small>
      <details><summary>Original suggestions</summary>{Object.entries(suggest.fields).filter(([,v])=>v).map(([k,v])=><p key={k}>{fields[k]||k} · {v}</p>)}{suggest.stages.length>1&&<p>Mixed stage cues · {suggest.stages.join(', ')}</p>}</details>
    </div>
    {!closed&&source.status!=='suppressed'&&<details><summary>Attach or retry a public source</summary><label>Evidence URL<input value={retry} onChange={e=>setRetry(e.target.value)} maxLength={2048}/></label><small>Retrieval replaces automatic suggestions; imported agent fields remain for comparison. Saved revisions remain local.</small><div className="choices"><button disabled={busy||!retry} onClick={()=>act('retry')}>Retrieve evidence</button></div></details>}
    <fieldset disabled={busy||closed} style={{border:0,padding:0,minWidth:0}}>
    <div className="reviewFields">
      <Market value={draft.market} onChange={v=>change('market',v)}/>
      {Object.entries(fields).map(([k,label])=><label key={k}>{label}<input type={['date','deadline'].includes(k)?'date':'text'} maxLength={500} value={draft[k]||''} onChange={e=>change(k,e.target.value)}/></label>)}
      <label>Law obligations (one point per line, up to 10; social media, games, then other)<textarea value={draft.obligations||''} onChange={e=>change('obligations',e.target.value)} maxLength={4000}/></label>
      <label>Risk tiers and applicability (300 words total with obligations)<textarea value={draft.riskTiers||''} onChange={e=>change('riskTiers',e.target.value)} maxLength={4000}/></label>
      <label>Stakeholder commentary (up to 50 words)<textarea value={draft.stakeholderSummary||''} onChange={e=>change('stakeholderSummary',e.target.value)} maxLength={1000}/></label>
      <label>Verified government response (up to 50 words; leave blank if unavailable)<textarea value={draft.governmentResponse||''} onChange={e=>change('governmentResponse',e.target.value)} maxLength={1000}/></label>
      <small>Summaries require primary-source review; never infer a government response. Notes remain private; only approved evidence-backed fields go in staged export.</small>
      {[['instrument','Related instrument',instruments,'laws'],['person','Related stakeholder',people,'people']].map(([k,label,options,group])=><label key={k}>{label}
        <select value={draft[k]} onChange={e=>change(k,e.target.value)}>
         <option value="">No confirmed link</option>
         {[...options].filter(([,o])=>o.market===draft.market).map(([id,o])=><option value={id} key={id}>{o.name}</option>)}
        </select>
        {suggest.links[group].map(([id,name])=><small key={id}>Possible name match · {name}</small>)}
      </label>)}
    </div>
    {!closed&&<>
      {available&&!matches.length&&<label className="affirm"><input type="checkbox" checked={verified} onChange={e=>verify(e.target.checked)}/>I checked the primary source, original date and status. No position or duty is inferred.</label>}
      {available&&material&&row.lineage&&priorEvidence?.status==='retrieved'&&<label className="affirm"><input type="checkbox" checked={materialVerified} onChange={e=>confirmMaterial(e.target.checked)}/>I verified both sources and confirmed a material change, not a restatement.</label>}
      {available&&agent&&draft.governmentResponse&&responseEvidence?.status==='retrieved'&&<label className="affirm"><input type="checkbox" checked={responseVerified} onChange={e=>confirmResponse(e.target.checked)}/>I checked the separate linked government response; this is an actual reply.</label>}
      <div className="choices">
      <button disabled={source.status==='suppressed'} onClick={()=>act('edit')}>Save review</button>
      <button className="primary" disabled={!verified||!available||matches.length>0||(material&&(!row.lineage||!materialVerified||priorEvidence?.status!=='retrieved'))||(agent&&draft.governmentResponse&&(!responseVerified||responseEvidence?.status!=='retrieved'))} onClick={()=>act('approve')}>Approve locally</button>
      <button onClick={()=>act('reject')}>Reject</button>
      </div>
    </>}
    </fieldset>
    <small>Local staging only. Export excludes notes and page excerpts.</small>
  </article>}
  <aside className="box"><h2>Review queue · {queue.length}</h2>
    <label>Search queue<input value={query} onChange={e=>search(e.target.value)}/></label>
    <label>Review status<select value={status} onChange={e=>filter(e.target.value)}><option value="">All statuses</option>{['pending','review','duplicate','approved','rejected'].map(s=><option key={s}>{s}</option>)}</select></label>
    <div className="queueList">{visible.map(x=><button className="candidate" key={x.id} aria-pressed={x.id===row?.id} disabled={busy} onClick={()=>act('get',x.id)}><small>{x.market||'Unassigned'} · {x.status}</small>{x.title}</button>)}</div>
    {!visible.length&&<p>{queue.length?'No matches.':'No saved candidates yet.'}</p>}
  </aside>
  </div>
 </section>
}
