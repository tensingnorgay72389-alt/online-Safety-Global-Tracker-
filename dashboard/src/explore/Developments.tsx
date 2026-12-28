import AuditedSource from './SourceLink'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { asOf, canonical, directory, instruments, isNamedStakeholder, people, places, related, reviewedNotes, weeklyCollectionQuality } from './model'
import { politics, verifiedGovernmentLinks } from './reviewedSummaries'
import {
  periods, developmentKinds, developmentWindow, developmentCutoff, evidenceOf, filterDevelopments,
  groupDevelopments, prepareDevelopments, distinctDevelopmentCount, type Development, type DevelopmentGroup, type Period,
} from './developmentModel'
import InlineObligations from './InlineObligations'
import { firstObligationCard } from './obligationModel'
import './developments.css'

const prepared = prepareDevelopments()
const sectorChoices = [...new Set(prepared.flatMap(d => d.sectors))].sort()
const formatDay = (day: string) => new Date(day + 'T00:00:00Z').toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})
const clean = (value: string) => value.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim()
const path = (name: string, id: string) => '/explore/' + name + '/' + encodeURIComponent(id)

function SourceLink({ url, label }: { url: string; label: string }) {
  return canonical(url) ? <AuditedSource url={url} label={label}/> : null
}

function DevelopmentRow({ d, groupIDs, expandObligations }: { d: Development; groupIDs: Set<string>; expandObligations: boolean }) {
  const e = d.event
  const digest = politics[e.id]
  const annotation = reviewedNotes[e.id]
  const actor = e.actor ? people.get(e.actor) : undefined
  const government = e.kind === 'Question' ? related(e).filter(x =>
    x.kind === 'Response' && !groupIDs.has(x.id) && !!evidenceOf(x) && x.date < developmentCutoff &&
    (!!verifiedGovernmentLinks[x.id]?.includes(e.id) ||
      /government respondent|minister|secretary of state|government|parliamentary secretary/i.test(x.role) && !/witness/i.test(x.role))) : []
  const unverifiedDeadline = /reported deadline|deadline unconfirmed|deadline.*unverified|deadline.*unavailable/i.test(e.stage + ' ' + e.summary)
  return (
    <article className="development-row">
      <div className="development-row-meta">
        <time dateTime={e.date}>{formatDay(e.date)}</time>
        <span className={'development-evidence ' + (d.evidence === 'Historical review' ? 'historical' : 'collected')}>{d.evidence}</span>
      </div>
      <div className="development-row-body">
        <div className="development-badges">
          <span className="development-kind">{d.kind}</span>
          {d.priority && <span className="development-priority">High priority</span>}
          {d.sectors.filter(s => s !== 'General / other').map(s => <span key={s}>{s}</span>)}
        </div>
        <h3>{clean(e.title)}</h3>
        <p className="development-stage">{e.stage || 'Reported action / statement'}{e.deadline &&
          <> <span> · {unverifiedDeadline ? 'Reported deadline (unconfirmed)' : 'Deadline'} {formatDay(e.deadline)}</span></>}</p>
        {(actor || e.venue) && <p className="development-attribution">
          {isNamedStakeholder(actor) ? <Link to={path('people', actor.id)}>{actor.name}</Link> : actor ? <>{actor.name} · {actor.type === 'Person' ? 'Attribution requires verification' : 'Institution / unnamed speaker'}</> : e.venue}
          {e.role && ' · ' + e.role}
          {actor && e.venue && e.venue !== actor.name && ' · Source / venue: ' + e.venue}
        </p>}
        {digest?.text || annotation?.text || e.summary ? <p className="development-summary">{digest?.text || annotation?.text || e.summary}</p> : null}
        <InlineObligations event={e} expanded={expandObligations}/>
        {annotation?.points?.length ? <ul className="development-points">{annotation.points.map(text => <li key={text}>{text}</li>)}</ul> : null}
        {government.length > 0 && <section className="development-linked-response">
          <h4>Linked government reply · context only</h4>
          {government.map(r => <div key={r.id}><p><strong>{formatDay(r.date)}</strong> · {politics[r.id]?.text || r.summary}</p>
            <SourceLink url={politics[r.id]?.source || r.url} label="Reply source" />
          </div>)}
        </section>}
        <div className="development-references">
          <SourceLink url={e.url} label="Event source" />
          {digest && canonical(digest.source) !== canonical(e.url) && <SourceLink url={digest.source} label="Reviewed commentary source" />}
          {d.citations.filter(u => ![canonical(e.url),canonical(digest?.source || '')].includes(canonical(u))).length > 0 &&
            <details><summary>Additional evidence ({d.citations.filter(u => ![canonical(e.url),canonical(digest?.source || '')].includes(canonical(u))).length})</summary>
              <ul>{d.citations.filter(u => ![canonical(e.url),canonical(digest?.source || '')].includes(canonical(u))).map((u, i) =>
                <li key={u}><SourceLink url={u} label={'Evidence ' + (i + 1) + ' · ' + new URL(u).hostname} /></li>)}</ul>
            </details>}
          {d.records.length > 1 && <span className="development-muted">{d.records.length} source records consolidated</span>}
        </div>
        <small className="development-origin">{e.origin}{d.evidence === 'Historical review' && ' · retrospective evidence; not a new alert'}</small>
      </div>
    </article>
  )
}

function GroupCard({ group }: { group: DevelopmentGroup }) {
  const groupIDs = new Set(group.items.flatMap(d => d.records.map(r => r.id)))
  const expandedObligations = firstObligationCard(group.items.map(d => d.event))
  const instrument = instruments.get(group.instrument)
  const timeline = new URLSearchParams({market: group.market, ...(group.instrument ? {instrument: group.instrument} : {})}).toString()
  return (
    <section className="development-card">
      <header>
        <div>
          <Link className="development-market" to={path('markets', group.market)}>{directory.get(group.market) || group.market}</Link>
          <span className="development-muted"> · Latest {formatDay(group.date)}</span>
          <h2>{clean(group.title)}</h2>
        </div>
        <div className="development-card-links">
          {instrument && <Link to={path('law', group.instrument)}>Instrument profile →</Link>}
          <Link to={'/explore/timeline?' + timeline}>Timeline →</Link>
        </div>
      </header>
      {group.items.slice(0, 4).map(d => <DevelopmentRow key={d.event.id} d={d} groupIDs={groupIDs} expandObligations={expandedObligations.has(d.event.id)} />)}
      {group.items.length > 4 && <details className="development-more-in-group">
        <summary>See {group.items.length - 4} more attributed records</summary>
        {group.items.slice(4).map(d => <DevelopmentRow key={d.event.id} d={d} groupIDs={groupIDs} expandObligations={expandedObligations.has(d.event.id)} />)}
      </details>}
    </section>
  )
}

export default function Developments() {
  const [params, setParams] = useSearchParams()
  const rawPeriod = params.get('period') || 'week'
  const period: Period = rawPeriod === 'month' || rawPeriod === 'year' ? rawPeriod : 'week'
  const includeHistory = params.get('history') !== '0'
  const window = developmentWindow(period)
  const kind = params.get('kind') || ''
  const market = params.get('market') || ''
  const sector = params.get('sector') || ''
  const search = params.get('q') || ''
  const [limit, setLimit] = useState(24)

  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(24)
  }

  const inWindow = useMemo(() => filterDevelopments(prepared, { period, includeHistory }), [period, includeHistory])
  const filtered = useMemo(() => filterDevelopments(inWindow, { period, includeHistory, kind, market, sector, search }), [inWindow, period, includeHistory, kind, market, sector, search])
  const groups = useMemo(() => groupDevelopments(filtered), [filtered])
  const marketCount = new Set(filtered.map(d => d.event.market)).size
  const retroCount = filtered.filter(d => d.evidence === 'Historical review' && !d.collected).length
  const duplicateCount = filtered.reduce((total,d) => total + d.records.length - 1,0)

  return (
    <div className="developments">
      <div className="development-kicker">Policy intelligence / Developments</div>
      <h1>What's changed</h1>
      <p className="development-lead">Track substantive developments across legislation, consultations, platform enforcement and political intelligence. The timeline follows the occurrence date, not the date a source was uploaded.</p>
      <section className="development-window" aria-label="Reporting period">
        <div className="development-periods" role="group" aria-label="Date window">
          {(Object.keys(periods) as Period[]).map(p => <button type="button" key={p} aria-pressed={p === period} onClick={() => filter('period',p)}>
            <strong>{periods[p].label}</strong><span>{periods[p].days} days</span>
          </button>)}
        </div>
        <div className="development-date">
          <span>Reporting period · UTC, inclusive</span>
          <strong>{formatDay(window.from)} – {formatDay(window.through)}</strong>
          <small>Reviewed snapshot cutoff {formatDay(window.cutoff)}, 00:00 UTC (exclusive). {window.days} completed days.</small>
        </div>
      </section>
      <section className="development-context">
        <label>
          <input type="checkbox" checked={includeHistory} onChange={ev => filter('history',ev.target.checked ? '' : '0')} />
          <span><strong>Include verified historical records</strong><small>Shows evidence-backed backfills by their original occurrence date. Turn off for collected archive and current-sweep signals only. Historical reviews are not new alerts.</small></span>
        </label>
        <p>The recurring collection covers the preceding seven days in priority markets. The retained weekly collection archive has its own cutoff of {formatDay(asOf)}, 00:00 UTC; the reviewed snapshot may include more recent evidence. Month and year views draw on both the retained archive and reviewed baseline. Coverage is not complete; lack of a recorded event does not mean no activity. <Link to="/explore/coverage">Coverage audit →</Link></p>
        {weeklyCollectionQuality ? <p><strong>Collection quality:</strong> {weeklyCollectionQuality.status}. {weeklyCollectionQuality.unresolved_routes} unresolved routes; {weeklyCollectionQuality.regression_routes} detected regressions. Certification: not established.</p> : <p><strong>Collection quality:</strong> The retained archive predates the new gate; no full-coverage or zero-signal conclusion is supported.</p>}
      </section>

      <div className="development-metrics" aria-label="Results summary" aria-live="polite">
        <div><strong>{distinctDevelopmentCount(filtered)}</strong><span>Distinct developments</span></div>
        <div><strong>{marketCount}</strong><span>Markets represented</span></div>
        <div><strong>{retroCount}</strong><span>Historical backfills</span></div>
        <div><strong>{duplicateCount}</strong><span>Duplicate records consolidated</span></div>
      </div>

      <section className="development-filters" aria-label="Filter developments">
        <div className="development-categories" role="group" aria-label="Development type">
          {['', ...developmentKinds].map(k => <button type="button" key={k} aria-pressed={k === kind} onClick={() => filter('kind',k)}>
            {k || 'All developments'} <span>{distinctDevelopmentCount(k ? inWindow.filter(d => d.kind === k) : inWindow)}</span>
          </button>)}
        </div>
        <div className="development-fields">
          <label>Market
            <select aria-label="Market" value={market} onChange={ev => filter('market',ev.target.value)}>
              <option value="">All markets</option>
              {places.map(([id,name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label>Sector
            <select aria-label="Sector" value={sector} onChange={ev => filter('sector',ev.target.value)}>
              <option value="">All sectors</option>
              {sectorChoices.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Search developments
            <input type="search" aria-label="Search developments" placeholder="Topic, law, platform or stakeholder" value={search} onChange={ev => filter('q',ev.target.value)} />
          </label>
          <button type="button" className="development-clear" onClick={() => { setParams(new URLSearchParams({ period, ...(!includeHistory ? { history:'0' } : {}) }), {replace:true}); setLimit(24) }}>Clear filters</button>
        </div>
      </section>

      <div className="development-results">
        <h2>{groups.length} policy thread{groups.length === 1 ? '' : 's'} · {distinctDevelopmentCount(filtered)} distinct event{distinctDevelopmentCount(filtered) === 1 ? '' : 's'}</h2>
        <p>Latest occurrence first. Related records share a thread where known. Different legislative stages, new deadlines, provider actions and distinct stakeholder positions are retained; reprints of the same event are consolidated.</p>
      </div>
      {groups.length === 0 ? <section className="development-empty">
        <h2>No matching reviewed developments</h2>
        <p>Try a longer date window, another market, or include verified historical records. Unverified leads and undated items are not counted.</p>
        <Link to="/explore/timeline">Explore the full policy timeline →</Link>
      </section> : <>
        {groups.slice(0,limit).map(g => <GroupCard key={g.key} group={g} />)}
        {limit < groups.length && <button type="button" className="development-load" onClick={() => setLimit(n => n + 24)}>Show more threads ({groups.length - limit} remaining)</button>}
      </>}
      <p className="development-footnote">Sources and review qualifications remain attached to each event. For the complete register, historical corrections, forthcoming deadlines and candidates awaiting review, visit the <Link to="/explore/timeline">policy timeline.</Link></p>
    </div>
  )
}
