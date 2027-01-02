import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { directory } from '../explore/model'
import { developmentWindow, filterDevelopments, groupDevelopments, prepareDevelopments, reviewedCurrentDay } from '../explore/developmentModel'
import { displayStage, formatUSDate, displayPolicyText } from '../explore/presentation'
import { regionLabel } from '../data/regions'
import AuditedSource from '../explore/SourceLink'

const prepared = prepareDevelopments()
const window = developmentWindow('week')

export default function KeyDevelopments({region}:{region:string}) {
  const [limit,setLimit] = useState(8)
  const grouped = useMemo(()=>groupDevelopments([...filterDevelopments(prepared,{period:'week',includeHistory:true,region}), ...reviewedCurrentDay(prepared,{period:'week',includeHistory:true,region})]
    .filter(d=>d.priority && d.event.kind !== 'Deadline')), [region])
  const groups = grouped.map(g=>({...g, latest:g.items.find(d=>d.event.date===g.date && d.kind!=='Political intelligence') || g.items[0]})).sort((a,b)=>b.date.localeCompare(a.date) || Number(a.latest.kind==='Political intelligence')-Number(b.latest.kind==='Political intelligence') || a.title.localeCompare(b.title))
  return <section className="key-feed" aria-label="Key developments in the last seven days">
    <header className="feed-heading">
      <div><h2>Key developments</h2><p>Last 7 completed days · {formatUSDate(window.from)} to {formatUSDate(window.through)} · {regionLabel(region)}</p></div>
      <Link to={'/explore/developments?'+new URLSearchParams({period:'week',...(region?{region}:{})})}>View all developments →</Link>
    </header>
    {groups.length ? <ul className="key-feed-list">{groups.slice(0,limit).map(g=>{
      const d=g.latest, e=d.event
      return <li key={g.key}><time dateTime={e.date}>{formatUSDate(e.date)}</time>
        <div className="feed-story"><div className="feed-meta"><Link to={'/explore/markets/'+g.market}>{directory.get(g.market)||g.market}</Link><span>{d.kind}</span>{d.evidence==='Historical review'&&<span>Historical review</span>}{e.date===window.cutoff&&<span>Verified additional update</span>}</div>
          <h3>{displayPolicyText(e.title)}</h3><p>{displayStage(e.stage)}{e.summary?' · '+displayPolicyText(e.summary):''}</p>
          <div className="feed-links"><AuditedSource url={e.url} label="Source"/>{g.items.length>1&&<Link to={'/explore/timeline?'+new URLSearchParams({market:g.market,...(g.instrument?{instrument:g.instrument}:{}),from:window.from,until:window.through})}>{g.items.length} linked records →</Link>}</div>
        </div></li>
    })}</ul>:<p className="feed-empty">No qualifying high-priority records in this verified window. This does not establish an absence of developments.</p>}
    {groups.length>limit&&<button className="feed-more" onClick={()=>setLimit(v=>v+8)}>Show more key developments</button>}
    <p className="feed-note">By event date, not collection date. Source-reviewed records only; scheduled deadlines are excluded. Verified targeted additions after the completed cutoff are marked separately.</p>
  </section>
}
