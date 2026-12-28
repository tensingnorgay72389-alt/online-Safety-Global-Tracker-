import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { actorCategory, directory, events, instruments, namedStakeholders, weeklyMarkets } from './model'
import { ringGroups, chartRingGroups, ringMarkers, stakeholderRingEntries, type RingGroup, type RingEntry } from './stakeholderRingsModel'
import AuditedSource from './SourceLink'
import { displayPolicyText, formatUSDate } from './presentation'
import './stakeholderRings.css'

export default function StakeholderRings({market}:{market:string}){
  const [role,setRole]=useState<RingGroup|''>('')
  const [query,setQuery]=useState('')
  const [selected,setSelected]=useState('')
  const [hovered,setHovered]=useState('')
  const loc=useLocation()
  const entries=useMemo(()=>stakeholderRingEntries(market,namedStakeholders(),events,actorCategory),[market])
  const counts=Object.fromEntries(ringGroups.map(g=>[g.id,entries.filter(x=>x.group===g.id).length])) as Record<RingGroup,number>
  const heads=entries.filter(e=>e.group==='heads')
  const filtered=entries.filter(e=>(!role||e.group===role)&&(!query.trim()||[e.name,...(e.actor?.roles.flatMap(r=>[r.role,r.office,r.party])||[]),...e.evidence.map(item=>item.topic)].join(' ').toLowerCase().includes(query.trim().toLowerCase())))
  const markers=ringMarkers(filtered,role)
  const activeEntry=markers.find(m=>m.entry.id===(hovered||selected))?.entry
  const changeRole=(next:RingGroup|'')=>{setRole(next);setHovered('');setSelected('')}
  const choose=(group:RingGroup)=>changeRole(role===group?'':group)
  if(!weeklyMarkets.has(market))return null
  return <section className="box stakeholder-rings" aria-label="Stakeholder map by recorded institutional role">
    <header className="rings-header"><div><small>POLITICAL INTELLIGENCE · {directory.get(market)||market}</small><h2>Stakeholder role map</h2></div><span className="rings-total">{entries.filter(x=>x.actor).length} named {entries.filter(x=>x.actor).length===1?'person':'people'} · {entries.filter(x=>!x.actor).length} court {entries.filter(x=>!x.actor).length===1?'authority':'authorities'}</span></header>
    <p>Institutional proximity by recorded role, not personal influence, policy stance, or reporting hierarchy. Roles are dated observations, not a verified current office roster.</p>
    <div className="rings-layout">
      <div className="rings-diagram-wrap">
        <div className="rings-diagram" role="group" aria-label="Concentric role map. Select an initial marker for the stakeholder name and evidence.">
          <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <circle cx="200" cy="200" r="196" className="rings-outer"/>
            <circle cx="200" cy="200" r="148" className="rings-middle"/>
            <circle cx="200" cy="200" r="70" className="rings-center"/>
          </svg>
          <span className="rings-center-label">Head of government</span>
          {!heads.length&&<span className="rings-no-head">No recorded head</span>}
          {heads.length===1&&(!role||role==='heads')&&markers.some(m=>m.entry.id===heads[0].id)&&<span className="rings-head-name">{heads[0].name}</span>}
          {markers.map(({entry,x,y,initials})=><button type="button" key={entry.id} className={'rings-marker marker-'+entry.group}
            style={{left:(x/4)+'%',top:(y/4)+'%'}} title={entry.name} aria-label={entry.name+' · '+ringGroups.find(g=>g.id===entry.group)?.label}
            aria-pressed={selected===entry.id} onMouseEnter={()=>setHovered(entry.id)} onMouseLeave={()=>setHovered('')} onFocus={()=>setHovered(entry.id)} onBlur={()=>setHovered('')}
            onClick={()=>setSelected(selected===entry.id?'':entry.id)}><span aria-hidden="true">{initials}</span></button>)}
        </div>
        <div className="rings-selected" aria-live="polite">
          {activeEntry?<><strong>{activeEntry.name}</strong><small>{ringGroups.find(g=>g.id===activeEntry.group)?.label} · {activeEntry.evidence.length} linked {activeEntry.evidence.length===1?'record':'records'}</small>
            {activeEntry.actor?<Link to={'/explore/people/'+encodeURIComponent(activeEntry.actor.id)} state={{back:loc.pathname+loc.search,parent:loc.state}}>Open stakeholder profile →</Link>:activeEntry.evidence[0]&&<AuditedSource url={activeEntry.evidence[0].url} label="Latest source evidence"/>}</>:<span>Hover, focus or select an initial marker to see the stakeholder's full name.</span>}
        </div>
        <div className="rings-legend" role="group" aria-label="Filter role markers and stakeholder directory">
          {chartRingGroups.map(id=>{
            const group=ringGroups.find(g=>g.id===id)!
            const shown=markers.filter(m=>m.entry.group===id).length
            const scoped=filtered.filter(e=>e.group===id).length
            return <button type="button" key={id} className={'rings-position rings-'+id} aria-pressed={role===id} onClick={()=>choose(id)} aria-label={group.label+', '+counts[id]+' recorded entries'}>
              <i className={'marker-key marker-'+id}/><span>{group.short}</span><strong>{counts[id]}</strong>{scoped>shown&&(!role||role===id)&&<small>+{scoped-shown} in list</small>}
            </button>
          })}
        </div>
        <p className="rings-caption">Center: national leadership · Middle: executive, regulators and judicial authorities · Outer: elected politicians and legislators. Visible markers prioritize linked evidence count, then alphabetically; the full list includes all recorded entries.</p>
      </div>
      <div className="rings-directory">
        <div className="rings-filters">
          <label>Stakeholder role<select value={role} onChange={e=>changeRole(e.target.value as RingGroup|'')}><option value="">All recorded roles ({entries.length})</option>{ringGroups.map(g=><option key={g.id} value={g.id}>{g.label} ({counts[g.id]})</option>)}</select></label>
          <label>Find a stakeholder / issue<input value={query} onChange={e=>{setQuery(e.target.value);setHovered('');setSelected('')}} placeholder="Name, role or topic"/></label>
        </div>
        <p className="rings-match" role="status">{filtered.length} matching {filtered.length===1?'entry':'entries'}{role?' · '+ringGroups.find(g=>g.id===role)?.label:''}</p>
        {ringGroups.map(g=>{
          const group=filtered.filter(e=>e.group===g.id)
          if(!group.length)return null
          return <details className="rings-list-group" key={g.id+'|'+(role||'all')+'|'+(query.trim()?'search':'browse')} open={!!role||!!query.trim()||g.id==='heads'||g.id==='ministers'}>
            <summary><strong>{g.label}</strong><span>{group.length}</span></summary>
            <RingList entries={group} back={loc.pathname+loc.search} parent={loc.state}/>
          </details>
        })}
        {!filtered.length&&<p className="rings-empty">No matching records in this evidence set. This does not establish absence of an actor or authority.</p>}
        <small className="rings-footnote">Additional roles remain separately filterable when their institutional proximity is not established. Court entries show only explicitly attributed reviewed decisions or orders.</small>
      </div>
    </div>
  </section>
}
function RingList({entries,back,parent}:{entries:RingEntry[];back:string;parent:unknown}){
  const [expanded,setExpanded]=useState(false)
  const shown=expanded?entries:entries.slice(0,8)
  return <div className="rings-person-list">
    {shown.map(entry=>{
      const latest=entry.actor?.roles.slice().sort((a,b)=>b.date.localeCompare(a.date))[0]
      return <article key={entry.id}>
        {entry.actor?<><Link to={'/explore/people/'+encodeURIComponent(entry.actor.id)} state={{back,parent}}>{entry.name} →</Link><small>{latest?.office||latest?.role||'Role details unavailable'}{latest?.date?' · '+formatUSDate(latest.date):''}</small><small>{entry.evidence.length} linked record{entry.evidence.length!==1?'s':''}</small></>:<>
          <strong>{entry.name}</strong><small>Judicial authority · institution, not individual</small>
          <details><summary>{entry.evidence.length} source-attributed judicial action{entry.evidence.length!==1?'s':''}</summary>
            {entry.evidence.map(e=><div className="rings-court-case" key={e.id}><strong>{formatUSDate(e.date)} · {e.title}</strong><p>{displayPolicyText(e.summary)}</p><AuditedSource url={e.url} label="Source evidence"/>{e.instrument&&instruments.has(e.instrument)&&<> · <Link to={'/explore/law/'+encodeURIComponent(e.instrument)}>{instruments.get(e.instrument)?.name}</Link></>}</div>)}
          </details>
        </>}
      </article>
    })}
    {entries.length>8&&<button className="rings-more" type="button" onClick={()=>setExpanded(!expanded)}>{expanded?'Show fewer':`Show all ${entries.length} entries`}</button>}
  </div>
}
