import {
  excluded,
  mapColor,
  activeMapped,
  displayMarkets,
  label,
  useStartingView,
} from './baseline'
import { Comparison } from './Comparison'
import { displayPolicyText, displayProse, formatUSDate } from '../explore/presentation'
import { Link } from 'react-router-dom'
import { lazy, Suspense, useMemo, useState } from 'react'
import { regionOptions, regionLabel, matchesRegion } from '../data/regions'
const KeyDevelopments = lazy(() => import('./KeyDevelopments'))
import {
  sectors,
  type Sector,
  areas,
  bands,
  counts,
  lenses,
  type Area,
  type Band,
  type Lens,
  type Market,
} from './assessments'
import Atlas from './Atlas'
import './overview.css'

function Details({
  market: m,
  area,
  drill,
  compare,
  seed,
}: {
  market: Market
  area: Area
  compare: boolean
  seed: boolean
  drill: (a: Area) => void
}) {
  const a = m.review
  return (
    <aside className="evidence" aria-live="polite">
      <div className="eyebrow">
        {m.shared
          ? 'Shared EU framework'
          : area === 'us'
            ? 'State / district'
            : 'Market assessment'}{' '}
        · {m.id}
      </div>
      <h3>{m.name}</h3>
      <Link className="profile-link" to={`/explore/markets/${m.id}`}>
        Open market profile →
      </Link>
      {compare ? (
        <Comparison id={m.id} reviewed={a?.band || (m.baselineEvidence ? 'purple' : 'none')} unresolved={!a && !!m.baselineEvidence} />
      ) : (
        <span className="bandlabel">
          <i className={m.band} style={{ backgroundColor: mapColor(m.band, seed) }} />
          {!a && m.baselineEvidence && !seed ? 'Uncertain: regulatory status not established' : label(m.band, seed)}
        </span>
      )}
      {m.shared && (
        <p>
          {seed ? 'Participating EU members share a market category.' : 'This rating reflects EU-wide rules.'} Domestic laws and enforcement in {m.name} may differ. <Link to="/explore/markets/EU">EU profile →</Link>
        </p>
      )}
      {a ? (
        <>
          {seed && <div className="eyebrow current-evidence-label">Current source-supported evidence</div>}
          <h4>{a.scope}</h4>
          <p>{displayPolicyText(a.why)}</p>
          <p className="sector-note">{displayPolicyText(a.gap)}</p>

          <div className="refs">
            <a href={m.url} target="_blank" rel="noreferrer">
              {m.title} ↗
            </a>
            {a.evidence && a.evidence !== m.url && (
              <a href={a.evidence} target="_blank" rel="noreferrer">
                {a.band === 'red'
                  ? 'Enforcement record'
                  : 'Supporting evidence'}{' '}
                ↗
              </a>
            )}
          </div>
          <small>
            {a.confidence} confidence ·{' '}
            <time dateTime={a.date}>
              {formatUSDate(a.date)}
            </time>
          </small>
        </>
      ) : m.baselineEvidence ? (
        <>
          <h4>Current regulatory status not established</h4>
          <p>{displayPolicyText(m.baselineEvidence.why)}</p>
          <p>{displayPolicyText(m.baselineEvidence.gap)}</p>
          {m.baselineEvidence.source && <div className="refs">
            <span>Legal context</span>
            <a href={m.baselineEvidence.source} target="_blank" rel="noreferrer">{m.baselineEvidence.title || 'Source'} ↗</a>
          </div>}
          <details>
            <summary>Coverage and source quality</summary>
            <p>{displayProse(m.baselineEvidence.coverage)}</p>
            <Link to="/explore/coverage">View coverage →</Link>
          </details>
        </>
      ) : <p>Regulatory status not established.</p>}
      {a && (
        <p className="sector-note">
          {m.sectors.join(' · ') || 'Sector unspecified'}
        </p>
      )}
      {m.other.map(({ item, title, url }) => (
        <div className="refs more" key={item.ref}>
          <b>
            {bands[item.band][0]} · {item.scope}
          </b>
          <p>
            {displayPolicyText(item.why)}
          </p>
          <p className="sector-note">{displayPolicyText(item.gap)}</p>
          <a href={url} target="_blank" rel="noreferrer">
            {title} ↗
          </a>
        </div>
      ))}
      {m.contextual.length > 0 && (
        <details>
          <summary>Related policy context ({m.contextual.length})</summary>
          {m.contextual.map(({item,title,url}) => (
            <div className="refs more" key={item.ref}>
              <b>{item.scope}</b>
              <p>{displayPolicyText(item.why)}</p>

              {url && <a href={url} target="_blank" rel="noreferrer">{title} ↗</a>}
            </div>
          ))}
        </details>
      )}
      {(m.register.length > 0 || m.historical) && (
        <details>
          <summary>Other instruments</summary>
          <p>
Separate from this regulatory assessment.
          </p>
          {m.historical && (
            <a href={m.historical.source_url} target="_blank" rel="noreferrer">
              July 2026 record · {m.historical.regulatory_status_label} ↗
            </a>
          )}
          {m.register.map((r) => (
            <p key={r.id}>
              {r.source_url ? (
                <a href={r.source_url} target="_blank" rel="noreferrer">
                  Source ↗
                </a>
              ) : (
                r.id
              )}{' '}
              · {r.name} · {r.status.replaceAll('_', ' ')}
            </p>
          ))}
        </details>
      )}
      {m.related.length > 0 && (
        <div className="refs more">
          <b>Context outside the rating</b>
          {m.related.map((x) => (
            <a key={x.url} href={x.url} target="_blank" rel="noreferrer">
              {x.status} · {x.title} ↗
            </a>
          ))}
        </div>
      )}
      {area === 'world' && (m.id === 'US' || m.shared) && (
        <button
          className="drill"
          onClick={() => drill(m.shared ? 'eu' : 'us')}
        >
          {m.id === 'US' ? 'Explore states + DC' : 'Explore EU members'} →
        </button>
      )}
    </aside>
  )
}
export default function Overview() {
  const [lens, setLens] = useState<Lens>('safety')
  const [area, setArea] = useState<Area>('world')
  const [region, setRegion] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Band>()
  const [id, setId] = useState('DE')
  const [sector, setSector] = useState<Sector[]>([])
  const [inventory, setInventory] = useState(false)
  const [activeOnly, setActiveOnly] = useState(true)
  const [requested, setRequested] = useState(true)
  const seed = useStartingView(lens, area, sector, requested)
  function mode(value: boolean) {
    setRequested(value)
    setFilter(undefined)
    if (value) {
      setSector([])
      if (area === 'us') switchArea('world')
    }
  }
  const rows = useMemo(
    () => displayMarkets(area === 'world' ? 'inventory' : area, lens, sector, seed),
    [area, lens, sector, seed],
  )
  const all = useMemo(
    () => displayMarkets('inventory', lens, sector, seed),
    [lens, sector, seed],
  )
  const baseSize = rows.length
  const match = (r: Market) =>
    [
      r.name,
      r.id,
      r.shared ? 'European Union EU' : '',
      r.review?.ref,
      r.title,
      r.review?.scope,
      r.baselineEvidence?.title,
      ...r.related.map((x) => x.title),
      ...r.other.map((x) => x.title),
      ...r.register.map((x) => x.name),
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase().trim())
  const matches = rows.filter(r=>matchesRegion(r.id,region) && match(r))
  const visible = matches.filter((r) => !filter || r.band === filter)
  const current =
    visible.find((r) => r.id === id) ||
    visible.find((r) => r.review) ||
    visible[0]
  const directoryRows = inventory
    ? all.filter((r) => matchesRegion(r.id,region) && match(r) && (!filter || r.band === filter))
    : visible
  const activeDirectory = seed && area==='world' && activeOnly && !query && !filter
  const directory = activeDirectory ? directoryRows.filter(r=>r.band!=='none' && r.band!=='grey') : directoryRows
  const totals = counts(matches)
  const categoryLegend = seed
  const legendRows = categoryLegend ? totals.filter(({band}) => band !== 'none') : totals
  function switchArea(next: Area) {
    setInventory(false)
    setArea(next)
    setRegion('')
    setFilter(undefined)
    setQuery('')
    setId(next === 'us' ? 'US-CA' : 'DE')
  }
  function choose(next: string) {
    if (inventory) {
      setArea('world')
      setQuery('')
      setFilter(undefined)
      setInventory(false)
    }
    setId(next)
    if (window.innerWidth <= 850)
      requestAnimationFrame(() =>
        document
          .querySelector('.evidence')
          ?.scrollIntoView({ block: 'nearest' }),
      )
  }
  return (
    <div className="overview">
      <div className="intro">
        <div>
          <div className="eyebrow">Overview / Regulatory landscape</div>
          <h1>Regulation heat map</h1>
        </div>
        <span className="asof">
          {seed ? 'Reference snapshot: December 28, 2026' : 'Source review: January 2, 2027'}
        </span>
      </div>
      <div className="lenses" role="group" aria-label="Regulatory lens">
        {(['ai', 'safety'] as Lens[]).map((l) => (
          <button
            key={l}
            aria-pressed={lens === l}
            onClick={() => {
              setLens(l)
              setFilter(undefined)
              setQuery('')
            }}
          >
            {lenses[l]}
          </button>
        ))}
      </div>
      {lens === 'safety' && (
        <div className="baseline-switch">
          <div
            className="regions"
            role="group"
            aria-label="Online safety map mode"
          >
            <button aria-pressed={seed} onClick={() => mode(true)}>
              Current map
            </button>
            <button aria-pressed={!seed} onClick={() => mode(false)}>
              Source-reviewed assessment
            </button>
          </div>
          <Link to="/explore/coverage">Coverage &amp; source quality →</Link>
        </div>
      )}
      <p className="scope">
        {seed
          ? '95 markets are assigned to active regulatory categories. The other 63 are N.A. and remain searchable. The source-reviewed assessment provides evidence and context separately.'
          : lens === 'ai'
            ? 'Binding AI obligations and statutory proposals. General privacy, procurement policy, and nonbinding guidance are context only.'
            : 'Access controls, reporting, safety, and design duties for social media, video games, and AI companions, including documented actions under broader laws.'}
        {lens==='ai' && <> <Link to="/explore/coverage">Coverage &amp; source quality →</Link></>}
      </p>
      <div className="panel">
        <div className="toolbar">
          <div className="regions" role="group" aria-label="Geographic view">
            {(Object.keys(areas) as Area[]).map((a) => (
              <button
                key={a}
                aria-pressed={a === area}
                onClick={() => switchArea(a)}
              >
                {areas[a]}
              </button>
            ))}
          </div>
          <label className="region-control">Region
            <select aria-label="Region" value={region} onChange={e=>{setRegion(e.target.value);setFilter(undefined);if(area!=='world')setArea('world');setInventory(false)}}>
              <option value="">All regions</option>
              {regionOptions.map(([key,name])=><option key={key} value={key}>{name}</option>)}
            </select>
          </label>
          <label className="search">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="M15 15l6 6" />
            </svg>
            <input
              type="search"
              aria-label="Search markets or instruments"
              placeholder="Find market or instrument"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <div className="sectors" role="group" aria-label="Sectors">
          <b>Sector</b>
          <button aria-pressed={!sector.length} onClick={() => setSector([])}>
            All
          </button>
          {sectors.map((x) => (
            <button
              key={x}
              aria-pressed={sector.includes(x)}
              onClick={() => {
                setFilter(undefined)
                setSector(
                  sector.includes(x)
                    ? sector.filter((y) => y !== x)
                    : [...sector, x],
                )
              }}
            >
              {sector.includes(x) ? '✓ ' : ''}
              {x}
            </button>
          ))}
          <span>{requested && lens === 'safety' ? 'Sector filters use source-reviewed evidence; clear sectors to return to the current map.' : 'Match any sector. Markets without matching evidence remain visible.'}</span>
        </div>
        <div className="legend-caption">
          {seed ? 'Current market categories' : 'Source-reviewed market assessments'} ·{' '}
          {area === 'world'
            ? region ? regionLabel(region) : '158 markets · EU rules shared'
            : area === 'us'
              ? '50 states and DC'
              : '27 members · EU law only'}
        </div>
        <div className={'legend' + (categoryLegend ? ' legend-reference' : '')} role="group" aria-label="Filter by assessment">
          {legendRows.map(({ band, count }) => (
            <button
              key={band}
              title={seed ? label(band, true) : bands[band][2]}
              aria-pressed={filter === band}
              onClick={() => setFilter(filter === band ? undefined : band)}
            >
              <span>
                <i
                  className={band}
                  style={{ backgroundColor: mapColor(band, seed) }}
                />
                <b>{count}</b>
              </span>
              {label(band, seed)}
            </button>
          ))}
        </div>
        <div className="summary" aria-live="polite">
          <span>
            <b>
              {visible.length} of {baseSize}
            </b>{' '}
            {area === 'eu'
              ? 'members · EU law only'
              : area === 'world'
                ? 'markets'
                : 'states and DC'}{' '}
            · {visible.filter((r) => seed ? r.band !== 'none' && r.band !== 'grey' : !!r.review).length}{' '}
            {seed
              ? 'in active categories'
              : area === 'eu'
                ? 'with EU coverage'
                : 'source-supported assessments'}
            {!seed && <> · {visible.filter(r=>!r.review).length} unresolved</>}
          </span>
          {(query || filter || region || sector.length > 0) && (
            <button
              onClick={() => {
                setQuery('')
                setFilter(undefined)
                setRegion('')
                setSector([])
              }}
            >
              Clear filters ×
            </button>
          )}
        </div>
        <div className="canvas">
          <Atlas
            seed={seed}
            key={area}
            area={area}
            rows={visible}
            allRows={rows}
            selected={current?.id}
            choose={choose}
          />
          {current ? (
            <Details
              compare={lens === 'safety' && !sector.length}
              seed={seed}
              market={current}
              area={area}
              drill={switchArea}
            />
          ) : (
            <p className="evidence">
              No matching entries. Clear filters to see the full map.
            </p>
          )}
        </div>
        <details>
          <summary>How to read the map</summary>
          {Object.entries(bands).filter(([key])=>!seed||key!=='none').map(([key, [name, , meaning]]) => (
            <p key={key}><b>{seed && key === 'grey' ? 'N.A.' : name}</b> · {seed && key === 'grey' ? 'Outside active market categorization. This does not establish an absence of relevant laws, enforcement or restrictions.' : displayProse(meaning)}</p>
          ))}
          <p>{seed ? 'Market categories are a planning view. The source-reviewed assessment separately identifies specific binding duties, statutory proposals and provider-level enforcement. N.A. does not mean unregulated.' : 'Purple can indicate unresolved regulatory status where qualifying evidence is unavailable. Red identifies substantive, documented provider enforcement or regulator-secured protective interventions. Historic blocks, negotiated feature restrictions, pending cases and final penalties are distinguished; enforcement in one sector does not establish enforcement in another.'} Select a color to filter the map.</p>
          <Link to="/explore/coverage">Coverage and methodology →</Link>
        </details>
      </div>
      <Suspense fallback={<section className="key-feed">Loading key developments…</section>}><KeyDevelopments region={region || (area==='eu'?'europe':area==='us'?'north-america':'')} /></Suspense>
      <section className="directory">
        <h2>Market directory</h2>
        {seed && area==='world' && <div className="regions" role="group" aria-label="Market directory scope">
          <button aria-pressed={activeOnly} onClick={()=>{setActiveOnly(true);setQuery('');setFilter(undefined)}}>Active markets ({activeMapped})</button>
          <button aria-pressed={!activeOnly} onClick={()=>{setActiveOnly(false);setQuery('');setFilter(undefined)}}>All 158 markets</button>
        </div>}
        {area !== 'world' && <div className="regions" role="group" aria-label="Directory scope">
          <button aria-pressed={!inventory} onClick={() => setInventory(false)}>
            Map selection
          </button>
          <button aria-pressed={inventory} onClick={() => setInventory(true)}>
            158 markets
          </button>
        </div>}
        <p>
          {directory.length} results ·{' '}
          {activeDirectory ? 'N.A. markets remain available through the all-markets view and search.' : inventory ? 'EU members share the EU-level assessment; domestic rules may differ.' : 'Choose a market to inspect the evidence above.'}
        </p>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Market</th>
                <th>{seed ? 'Market category' : 'Assessment'}</th>
                <th>Regulatory scope</th>
                <th>Evidence</th>
              </tr>
            </thead>
            <tbody>
              {[...directory]
                .sort((a, b) => Number(!!b.review) - Number(!!a.review))
                .map((r) => (
                  <tr
                    key={r.id}
                    className={r.id === current?.id ? 'current' : ''}
                  >
                    <td>
                      <button
                        onClick={() => {
                          choose(r.id)
                          document
                            .querySelector('.canvas')
                            ?.scrollIntoView({ block: 'start' })
                        }}
                      >
                        {r.name}
                        {r.shared ? ' · EU' : ''}
                      </button>{' '}
                      <Link to={'/explore/markets/' + r.id}>Profile →</Link>
                    </td>
                    <td>
                      <span className="bandlabel">
                        <i
                          className={r.band}
                          style={{ backgroundColor: mapColor(r.band, seed) }}
                        />
                        {seed && excluded.includes(r.id) ? 'N.A.' : !seed && !r.review && r.baselineEvidence ? 'Uncertain: regulatory status not established' : label(r.band, seed)}
                      </span>
                    </td>
                    <td>
                      {r.review?.scope || r.baselineEvidence?.title || r.related[0]?.status || 'Regulatory status not established'}
                      <br />
                      <small>
                        {r.sectors.join(' · ') || 'Sector unspecified'}
                      </small>
                    </td>
                    <td>
                      {r.url ? (
                        <a href={r.url} target="_blank" rel="noreferrer">
                          Source{' '}
                          ↗
                        </a>
                      ) : r.baselineEvidence?.source ? (
                        <a href={r.baselineEvidence.source} target="_blank" rel="noreferrer">Legal context ↗</a>
                      ) : r.related.length ? (
                        <a
                          href={r.related[0].url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Context only ↗
                        </a>
                      ) : (
                        'Unavailable'
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
