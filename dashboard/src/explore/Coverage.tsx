import {useState} from 'react'
import {Link} from 'react-router-dom'
import snapshot from './coverageSnapshot.json'
export default function Coverage(){
 const [query,setQuery]=useState('')
 const list=Object.entries(snapshot.markets).filter(([k,m])=> (k+' '+m.name).toLowerCase().includes(query.toLowerCase()))
 return <section>
  <div className="box"><h2>Coverage is not certification</h2>
   <p>Initial inventory completed for 21 priority markets. No market has full certification. A configured route is not a successful collection. The dated samples below come from the historical audit; incomplete extraction, blocked and unattempted sources do not establish an absence of developments.</p>
   <p>Snapshot: {snapshot.asOf} · audit {snapshot.runDate}. Separate future rolling seven-day monitoring from the historical register.</p>
   <p>158 original markets remain searchable. Only 61 exact original heat-map assignments were recoverable; remaining original assignments are unknown, not unregulated. AI regulation uses its own lens.</p>
   <label>Search coverage jurisdiction <input value={query} onChange={e=>setQuery(e.target.value)}/></label>
  </div>
  {list.map(([code,m])=><details key={code} className="box"><summary>{m.name} · {code} · {m.gates} open gates</summary><p><Link to={'/explore/markets/'+code}>Open market profile</Link></p>
   <p>Recorded route conditions: {Object.entries(m.health).map(([k,v])=>k.replaceAll('_',' ')+': '+v).join(' · ') || 'No proof'}</p>
   <p>Restricted or throttled routes: {m.errorsAccess}. Attributed positions: {m.positions}.</p>
   <div style={{overflowX:'auto'}}><table><thead><tr><th>Channel</th><th>Configured</th><th>Attempted</th><th>Sampled</th><th>In-window sample</th></tr></thead><tbody>{Object.entries(m.channels).map(([name,c])=><tr key={name}><td>{name.replaceAll('_',' ')}</td><td>{c.configured}</td><td>{c.attempted}</td><td>{c.document_sample}</td><td>{c.window_sample}</td></tr>)}</tbody></table></div>
   <p>Recorded errors: {Object.entries(m.errors).map(([k,v])=>k+': '+v).join(' · ')||'No errors recorded; not proof of completeness'}</p>
  </details>)}
 </section>
}
