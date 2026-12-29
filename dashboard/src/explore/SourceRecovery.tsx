import {useState} from 'react'
import recovery from './sourceRecoverySnapshot.json'
import {formatUSDate} from './presentation'
export default function SourceRecovery({query}: {query:string}) {
  const [state,setState]=useState('unresolved')
  const [shown,setShown]=useState(35)
  const search=query.trim().toLowerCase()
  const rows=recovery.rows.filter(r=>(!state||r.state===state)&&(!search||(r.market+' '+r.name+' '+r.url).toLowerCase().includes(search)))
  return <section className="box source-recovery">
    <h2>Failed-source recovery</h2>
    <p>{formatUSDate(recovery.date)} · {recovery.note}</p>
    <div className="recovery-metrics">
      <div><strong>{recovery.originalFailures}</strong><span>Previously failed routes rechecked</span></div>
      <div><strong>{recovery.retrieved}</strong><span>Reachable again</span></div>
      <div><strong>{recovery.dated}</strong><span>Expose dated record leads</span></div>
      <div><strong>{recovery.unresolved}</strong><span>Still inaccessible</span></div>
    </div>
    <label>Recovery status <select value={state} onChange={e=>{setState(e.target.value);setShown(35)}}>
      <option value="unresolved">Still inaccessible</option>
      <option value="dated leads">Reachable, dated leads</option>
      <option value="reachable, date evidence absent">Reachable, date evidence absent</option>
      <option value="">All rechecked routes</option>
    </select></label>
    <details><summary>Route-by-route results ({rows.length})</summary>
      <div style={{overflowX:'auto'}}><table><thead><tr><th>Market</th><th>Official source</th><th>Previous result</th><th>Latest access</th><th>Dated leads</th></tr></thead><tbody>
        {rows.slice(0,shown).map((r,i)=><tr key={r.market+'|'+r.url+'|'+i}><td>{r.market}</td><td><a href={r.url} target="_blank" rel="noreferrer">{r.name}</a></td><td>{r.previous}</td><td>{r.current}</td><td>{r.dated}</td></tr>)}
      </tbody></table></div>
      {shown<rows.length&&<button type="button" onClick={()=>setShown(n=>n+50)}>Show more sources</button>}
    </details>
  </section>
}
