import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { actorCategories, actorCategory, directory, events, instruments, isPrimary, canonical, namedStakeholders, weeklyMarkets, people, related, type Item, type Actor } from './model'
import { availablePropositions, spectrumBands, spectrumRows, positionInstrument, positionItems, orderedSpectrumBandCount, spectrumSourceLabel, spectrumSourceAccepted, type SpectrumBand } from './spectrumModel'
import { politics, verifiedGovernmentLinks } from './reviewedSummaries'
import AuditedSource from './SourceLink'
import { displayPolicyText, displayProse, formatUSDate } from './presentation'
import './stakeholderSpectrum.css'

const colors: Record<SpectrumBand, string> = {
  'Strongly opposed': '#962b32', Opposed: '#b84542', 'Qualified opposition': '#ae6c69', Neutral: '#687382', 'Qualified support': '#608a68', Supportive: '#247451', 'Strongly supportive': '#155d3b', 'Mixed / conditional': '#8b6524', 'Not classified': '#97a0ac',
}
const sourceEligible = (url: string, item?: Item) => spectrumSourceAccepted(url, item, isPrimary, canonical)
const short = (text: string) => text.length > 120 ? text.slice(0,117) + '…' : text
export default function StakeholderSpectrum({market}: {market: string}) {
  const loc = useLocation()
  const [choice, setChoice] = useState('')
  const [role, setRole] = useState('')
  const [instrument, setInstrument] = useState('')
  const [selectedBand, setSelectedBand] = useState<SpectrumBand | ''>('')
  const roster = useMemo(() => namedStakeholders().filter(a => a.market === market), [market])
  const rows = useMemo(() => events.filter(e => e.market === market), [market])
  const positionRows = useMemo(() => positionItems(rows), [rows])
  const rosterIds = useMemo(() => new Set(roster.map(a => a.id)), [roster])
  const instrumentOptions = useMemo(() => [...new Set(positionRows.filter(e => rosterIds.has(e.actor) && positionInstrument(e) && instruments.has(positionInstrument(e))).map(positionInstrument))].map(id=>[id,instruments.get(id)!.name] as const).sort((a,b)=>a[1].localeCompare(b[1])), [positionRows,rosterIds])
  const selectedInstrument = instrumentOptions.some(([id])=>id===instrument) ? instrument : ''
  const scoped = selectedInstrument ? positionRows.filter(e=>positionInstrument(e)===selectedInstrument) : positionRows
  const focusRows = selectedInstrument ? rows.filter(e=>positionInstrument(e)===selectedInstrument || positionItems([e]).some(p=>positionInstrument(p)===selectedInstrument)) : rows
  const filtered = role ? roster.filter(a => actorCategory(a) === role) : roster
  const options = availablePropositions(scoped, new Set(filtered.map(a=>a.id)), instruments, sourceEligible)
  const proposition = options.find(x => x.id === choice) || options[0]
  const positions = proposition ? spectrumRows(filtered, scoped, proposition, sourceEligible) : []
  const groups = spectrumBands.map(band => ({band, rows: positions.filter(x => x.band === band)}))
  const classifiedOverall = new Set(options.flatMap(p=>spectrumRows(filtered,scoped,p,sourceEligible).filter(r=>r.band!=='Not classified').map(r=>r.actor.id)))
  const classifiedHere=positions.filter(r=>r.band!=='Not classified').length
  if (!weeklyMarkets.has(market)) return null
  return <section className="box stakeholder-spectrum" aria-label="Stakeholder policy support spectrum">
    <div className="spectrum-heading"><div><small>POLITICAL INTELLIGENCE · {directory.get(market) || market}</small><h2>Stakeholder support spectrum</h2></div><small className="spectrum-count">{filtered.length} named people</small></div>
    <p>Policy-specific positions. {classifiedOverall.size} of {filtered.length} named stakeholders have a recorded position across {options.length} propositions in this scope.</p>
    <div className="spectrum-controls">
        <label>Regulation / instrument<select value={selectedInstrument} onChange={e=>{setInstrument(e.target.value);setChoice('');setSelectedBand('')}}>
          <option value="">All instruments and unlinked issues</option>{instrumentOptions.map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select></label>
        <label>Policy proposition<select disabled={!proposition} value={proposition?.id || ''} onChange={e => {setChoice(e.target.value); setSelectedBand('')}}>
          {!proposition && <option value="">No classified proposition</option>}{options.map(p => <option value={p.id} key={p.id}>{short(displayProse(p.label))}{p.mode === 'exact' && p.instrument ? ' · '+short(instruments.get(p.instrument)?.name || p.instrument) : ''} ({p.actorCount} {p.actorCount===1?"person":"people"}; {p.evidenceCount} {p.evidenceCount===1?"record":"records"})</option>)}
        </select></label>
        <label>Stakeholder role<select value={role} onChange={e => { setRole(e.target.value); setSelectedBand('') }}>
          <option value="">All named roles</option>{actorCategories.map(x => <option key={x}>{x}</option>)}
        </select></label>
      </div>
    {!proposition ? <p className="spectrum-empty">No recorded explicit positions for this selection. Absence of a position does not establish neutrality.</p> : <>
      <div className="spectrum-proposition"><strong>{proposition.mode === 'instrument' ? proposition.label : proposition.mode==='issue'?'Cross-instrument issue (compare specific measures)':'Selected proposition'}</strong><p>{displayProse(proposition.proposition)}</p>{proposition.mode==='issue'&&<small>Positions address this shared policy question. They do not imply support for every instrument or every provision.</small>}{proposition.instrument && <Link to={'/explore/law/'+encodeURIComponent(proposition.instrument)}>Instrument profile →</Link>}</div>
      <p className="spectrum-note">{classifiedHere} classified for this proposition; {positions.length-classifiedHere} have no recorded position on it.</p>
      <div className="spectrum-scale" role="group" aria-label="Recorded categorical positions">
        {groups.slice(0,orderedSpectrumBandCount).map(({band,rows}) => <button type="button" aria-pressed={selectedBand === band} className={'spectrum-bin '+(selectedBand===band?'active':'')} key={band} onClick={() => setSelectedBand(selectedBand === band ? '' : band)} style={{'--band':colors[band]} as React.CSSProperties}>
          <span>{band}</span><strong>{rows.length}</strong><span className="spectrum-dots" aria-hidden="true">{rows.slice(0,24).map(r => <i key={r.actor.id}/>)}{rows.length>24 && <b>+{rows.length-24}</b>}</span>
        </button>)}
      </div>
      <div className="spectrum-extra">
        {groups.slice(orderedSpectrumBandCount).map(({band,rows}) => <button type="button" aria-pressed={selectedBand===band} key={band} onClick={() => setSelectedBand(selectedBand===band?'':band)} style={{'--band':colors[band]} as React.CSSProperties}><span className="spectrum-mark"/>{band}: <strong>{rows.length}</strong></button>)}
        {selectedBand && <button type="button" onClick={() => setSelectedBand('')} >Show all</button>}
      </div>
      <p className="spectrum-note">Positions use attributed remarks, not votes or office. Strong and qualified classifications require explicit evidence. Neutral and unclassified are distinct. Select a category to view stakeholders.</p>
      <div className="spectrum-results">
        {groups.filter(x => !selectedBand || x.band === selectedBand).map(({band,rows}) => rows.length > 0 && <details key={band} open={band!=='Not classified' || selectedBand===band}>
          <summary style={{color:colors[band]}}>{band} · {rows.length}</summary>
          <div className="spectrum-person-list">{rows.map(r => <article key={r.actor.id}>
            <Link to={'/explore/people/'+encodeURIComponent(r.actor.id)} state={{back:loc.pathname+loc.search,parent:loc.state}}>{r.actor.name} →</Link>
            <small>{actorCategory(r.actor)}</small>
            {r.evidence.length ? <details><summary>{r.evidence.length} dated source record{r.evidence.length!==1?'s':''}</summary>{r.evidence.map(({item,url,band}) => <div className="spectrum-evidence" key={item.id}>
              <strong>{formatUSDate(item.date)} · {displayProse(item.stance)}</strong><small>{band} · {spectrumSourceLabel(item)} · {item.title}{positionInstrument(item)&&proposition.mode==='issue'?' · '+(instruments.get(positionInstrument(item))?.name||positionInstrument(item)):''}{item.sourceLocator ? " · "+item.sourceLocator : ""}</small><p>{displayPolicyText(item.positionRationale || item.summary || item.proposition)}</p><AuditedSource url={url} label={item.stanceEvidence ? spectrumSourceLabel(item) : "Dated source"}/>
            </div>)}</details> : <small>No explicit position on this proposition.</small>}
          </article>)}</div>
        </details>)}
        {!positions.length && <p>No named people match this role filter.</p>}
      </div>
    </>}
    <IssueFocus actors={filtered} rows={focusRows} market={market} selectedInstrument={selectedInstrument}/>
  </section>
}

function isGovernmentReply(e: Item) {
  return !!verifiedGovernmentLinks[e.id]?.length || (e.kind === 'Response' && /government respondent|minister|secretary of state|government|parliamentary secretary/i.test(e.role) && !/witness/i.test(e.role))
}
function IssueFocus({actors,rows,market,selectedInstrument}:{actors:Actor[];rows:Item[];market:string;selectedInstrument:string}) {
  const loc=useLocation()
  const [query,setQuery]=useState('')
  const [onlyQuestions,setOnlyQuestions]=useState(false)
  const term=query.trim().toLowerCase()
  const usable=rows.filter(e=>['Question','Statement','Response','Committee','Debate','Milestone'].includes(e.kind) && (!onlyQuestions || e.kind==='Question') && (!term || [e.topic,e.proposition,e.title,e.issue,e.summary,e.addressee,e.requestedAction,...(e.issueFocus||[]),politics[e.id]?.text,people.get(e.actor)?.name].join(' ').toLowerCase().includes(term)))
  const grouped=actors.map(actor=>({actor,items:usable.filter(e=>e.actor===actor.id).sort((a,b)=>b.date.localeCompare(a.date))})).filter(g=>g.items.length)
  function attribution(id:string){const a=people.get(id);return a?.name}
  function evidenceSource(e:Item) {
    const summary=politics[e.id]
    const url=summary?.source && isPrimary(summary.source) ? summary.source : e.url
    return sourceEligible(url,e) ? <AuditedSource url={url} label={e.stanceEvidence ? spectrumSourceLabel(e) : undefined}/> : <small>Source link not confirmed</small>
  }
  return <section className="spectrum-focus" aria-label="Stakeholder issue focus">
    <h3>Issue focus and questions · {grouped.length} stakeholders</h3>
    <p>{selectedInstrument ? 'Issues and questions connected to this instrument.' : 'Issues and questions in this market.'}</p>
    <div className="spectrum-controls spectrum-focus-controls">
      <label>Find issue / stakeholder<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. loot boxes, age assurance, platform liability"/></label>
      <label className="spectrum-checkbox"><input type="checkbox" checked={onlyQuestions} onChange={e=>setOnlyQuestions(e.target.checked)}/> Questions only</label>
    </div>
    {grouped.map(({actor,items})=><details key={actor.id} className="spectrum-focus-actor">
      <summary><strong>{actor.name}</strong> · {actorCategory(actor)} · {items.length} {items.length===1?"record":"records"} · {items.filter(x=>x.kind==='Question').length} {items.filter(x=>x.kind==='Question').length===1?"question":"questions"}
        <span className="spectrum-issue-preview">{[...new Set(items.map(e=>e.topic || e.issue || e.proposition).filter(Boolean))].slice(0,3).map(issue=><span key={issue}>{short(displayProse(issue))}</span>)}</span>
      </summary>
      <Link to={'/explore/people/'+encodeURIComponent(actor.id)} state={{back:loc.pathname+loc.search,parent:loc.state}}>Full stakeholder profile →</Link>
      {items.map(e=><article key={e.id} className="spectrum-focus-record">
        <small>{formatUSDate(e.date)} · {e.kind} · {displayProse(e.topic || e.issue || 'Issue not specified')}</small>
        <strong>{e.title}</strong>{e.sourceLocator && <small>{e.sourceLocator}</small>}
        {positionInstrument(e) && !selectedInstrument && <Link to={'/explore/law/'+encodeURIComponent(positionInstrument(e))}>{instruments.get(positionInstrument(e))?.name || positionInstrument(e)} →</Link>}
        <p>{displayPolicyText(politics[e.id]?.text || e.summary || e.proposition) || 'No verified description available.'}</p>
        {e.issueFocus?.length ? <p><b>Issue focus:</b> {displayProse(e.issueFocus.join(' · '))}</p>:null}{e.addressee&&<p><b>Addressee:</b> {e.addressee}</p>}{e.requestedAction&&<p><b>Requested action / clarification:</b> {displayProse(e.requestedAction)}</p>}{e.kind==='Question' ? <small>Question / scrutiny · position not stated</small> : <small>{displayProse(e.stance) || 'Position not stated'}</small>}
        {evidenceSource(e)}
        {(e.kind==='Question'||related(e).some(x=>x.market===market&&isGovernmentReply(x))) && (()=>{const replies=related(e).filter(x=>x.market===market && isGovernmentReply(x));return replies.length ? <div className="spectrum-replies"><strong>Linked government {replies.length===1?'reply':'replies'}</strong>{replies.map(x=><div key={x.id}><small>{formatUSDate(x.date)} · {attribution(x.actor) || x.venue || 'Government respondent not individually identified'}</small><p>{displayPolicyText(politics[x.id]?.text || x.summary) || 'Reply details unavailable.'}</p>{evidenceSource(x)}</div>)}</div> : <small className="spectrum-no-reply">No linked government reply verified.</small>})()}
      </article>)}
    </details>)}
    {!grouped.length && <p>No issue records match this selection.</p>}
  </section>
}
