import {
  displayMarkets,
  label,
  provenance,
  recovered,
  totals as reconciliation,
  useStartingView,
} from './baseline'
import { Comparison } from './Comparison'
import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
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
}: {
  market: Market
  area: Area
  compare: boolean
  drill: (a: Area) => void
}) {
  const a = m.review
  return (
    <aside className="evidence" aria-live="polite">
      <div className="eyebrow">
        {area === 'eu'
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
        <Comparison id={m.id} reviewed={a?.band || 'none'} />
      ) : (
        <span className="bandlabel">
          <i className={m.band} style={{ backgroundColor: bands[m.band][1] }} />
          {bands[m.band][0]}
        </span>
      )}
      {area === 'eu' && (
        <p>
          EU-wide rules only. Domestic laws and enforcement in {m.name} have not
          been assessed.
        </p>
      )}
      {a ? (
        <>
          <h4>{a.scope}</h4>
          <p>{a.why}</p>
          <p className="gap"><b>Heat-map eligibility</b> · {a.eligibility.reason}</p>
          <div className="refs">
            <a href={m.url} target="_blank" rel="noreferrer">
              {m.title} ↗
            </a>
            {a.evidence && a.evidence !== m.url && (
              <a href={a.evidence} target="_blank" rel="noreferrer">
                {m.band === 'red'
                  ? 'Enforcement record'
                  : 'Supporting evidence'}{' '}
                ↗
              </a>
            )}
          </div>
          <p className="gap">
            <b>Coverage</b> · {a.gap}
          </p>
          <small>
            {a.confidence} confidence ·{' '}
            <time dateTime={a.date}>
              {new Date(a.date).toLocaleDateString('en-GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </time>
          </small>
        </>
      ) : (
        <p>
          This lens has no reviewed assessment here. The absence of a rating
          says nothing about the rules in force.
        </p>
      )}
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
            {item.why} {item.gap} <b>Eligibility:</b> {item.eligibility.reason}
          </p>
          <a href={url} target="_blank" rel="noreferrer">
            {title} ↗
          </a>
        </div>
      ))}
      {m.contextual.length > 0 && (
        <details>
          <summary>Context only · excluded from heat-map colour ({m.contextual.length})</summary>
          {m.contextual.map(({item,title,url}) => (
            <div className="refs more" key={item.ref}>
              <b>{item.scope}</b>
              <p>{item.why} {item.gap}</p>
              <p><b>Why excluded:</b> {item.eligibility.reason}</p>
              {url && <a href={url} target="_blank" rel="noreferrer">{title} ↗</a>}
            </div>
          ))}
        </details>
      )}
      {(m.register.length > 0 || m.historical) && (
        <details>
          <summary>Historical records &amp; leads</summary>
          <p>
            Outside this rating and sector filters. Verify current status before
            use.
          </p>
          {m.historical && (
            <a href={m.historical.source_url} target="_blank" rel="noreferrer">
              July 2026 legacy record · {m.historical.regulatory_status_label} ↗
            </a>
          )}
          {m.register.map((r) => (
            <p key={r.id}>
              {r.source_url ? (
                <a href={r.source_url} target="_blank" rel="noreferrer">
                  {r.id} ↗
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
      {area === 'world' && ['US', 'EU'].includes(m.id) && (
        <button
          className="drill"
          onClick={() => drill(m.id === 'EU' ? 'eu' : 'us')}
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
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Band>()
  const [id, setId] = useState('EU')
  const [sector, setSector] = useState<Sector[]>([])
  const [inventory, setInventory] = useState(false)
  const [requested, setRequested] = useState(true)
  const seed = useStartingView(lens, area, sector, requested)
  const canSeed = lens === 'safety' && !sector.length && area !== 'us'
  function mode(value: boolean) {
    setRequested(value)
    setFilter(undefined)
    if (value) {
      setSector([])
      if (area === 'us') switchArea('world')
    }
  }
  const rows = useMemo(
    () => displayMarkets(area, lens, sector, seed),
    [area, lens, sector, seed],
  )
  const all = useMemo(
    () => displayMarkets('inventory', lens, sector, seed),
    [lens, sector, seed],
  )
  const baseSize = area === 'world' ? 139 : area === 'us' ? 51 : seed ? 20 : 27
  const match = (r: Market) =>
    [
      r.name,
      r.id,
      r.review?.ref,
      r.title,
      r.review?.scope,
      ...r.related.map((x) => x.title),
      ...r.other.map((x) => x.title),
      ...r.register.map((x) => x.name),
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase().trim())
  const matches = rows.filter(match)
  const visible = matches.filter((r) => !filter || r.band === filter)
  const current =
    visible.find((r) => r.id === id) ||
    visible.find((r) => r.review) ||
    visible[0]
  const directory = inventory
    ? all.filter((r) => match(r) && (!filter || r.band === filter))
    : visible
  const totals = counts(matches)
  function switchArea(next: Area) {
    setInventory(false)
    setArea(next)
    setFilter(undefined)
    setQuery('')
    setId(next === 'us' ? 'US-CA' : next === 'eu' ? 'DE' : 'EU')
  }
  function choose(next: string) {
    if (inventory) {
      setArea(all.find((r) => r.id === next)?.shared ? 'eu' : 'world')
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
          {seed ? provenance : 'Reviewed sample · 26 Dec 2026'}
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
            aria-label="Online safety evidence"
          >
            <button aria-pressed={seed} onClick={() => mode(true)}>
              2026 baseline
            </button>
            <button aria-pressed={!seed} onClick={() => mode(false)}>
              Reviewed evidence
            </button>
          </div>
          <span>
            {!canSeed
              ? 'Sector and US state views use reviewed evidence only.'
              : seed
                ? 'Historical reference · exact date unspecified · no current legal conclusion'
                : 'Evidence through 26 Dec 2026 · partial coverage'}
          </span>
        </div>
      )}
      {seed ? (
        <section className="reference">
          <div>
            <strong>{recovered} of 158 assigned</strong> · {158 - recovered}{' '}
            unresolved · Reference · 95 coloured (35 red, 38 amber, 15 purple, 7
            teal) and 63 grey.
          </div>
          <details>
            <summary>Compare the 158-market totals</summary>
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Reference</th>
                  <th>Assigned</th>
                  <th>Gap</th>
                </tr>
              </thead>
              <tbody>
                {reconciliation.map((x) => (
                  <tr key={x.band}>
                    <td>
                      <i style={{ background: bands[x.band][1] }} />
                      {bands[x.band][0]}
                    </td>
                    <td>{x.reference}</td>
                    <td>{x.assigned}</td>
                    <td>{x.missing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              The user supplied the 2026 Heat and Tension Mapping reference.
              Only individually identified markets and the specified 20 EU
              members receive a colour. The seven excluded EU members are
              Belgium, Cyprus, Estonia, Latvia, Luxembourg, Malta and Slovenia.
              US rules vary by state.
            </p>
            <p>
              Hatching marks unresolved assignments. Grey requires explicit
              evidence. The reviewed view evaluates the available instruments
              independently. A difference does not establish a legal change.
            </p>
          </details>
        </section>
      ) : (
        <p className="scope">
          {lens === 'ai'
            ? 'Binding substantive AI obligations and statutory proposals only. General privacy, procurement policy and nonbinding guidance remain context. Independent of the online safety baseline.'
            : 'Sector-specific social-media, gaming and AI companion access-control, reporting, safety and design duties. General privacy and nonbinding guidance do not change the colour. Sector filters use reviewed applicability only.'}{' '}
          Enforcement history is limited to the evidence reviewed.
        </p>
      )}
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
          <span>Match any · reviewed scope</span>
        </div>
        <div className="legend-caption">
          {seed ? 'Assigned map entries' : 'Reviewed map entries'} ·{' '}
          {area === 'world'
            ? 'EU grouped once'
            : area === 'us'
              ? '50 states and DC'
              : seed
                ? '20 reference members'
                : '27 members · EU law only'}
        </div>
        <div className="legend" role="group" aria-label="Filter by assessment">
          {totals.map(({ band, count }) => (
            <button
              key={band}
              title={seed ? label(band, true) : bands[band][2]}
              aria-pressed={filter === band}
              onClick={() => setFilter(filter === band ? undefined : band)}
            >
              <span>
                <i
                  className={band}
                  style={{ backgroundColor: bands[band][1] }}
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
              ? seed
                ? 'members · reference'
                : 'members · EU law only'
              : area === 'world'
                ? 'markets · EU counted once'
                : 'states and DC'}{' '}
            · {visible.filter((r) => r.band !== 'none').length}{' '}
            {seed
              ? 'assigned'
              : area === 'eu'
                ? 'with EU coverage'
                : 'assessed'}
          </span>
          {(query || filter || sector.length > 0) && (
            <button
              onClick={() => {
                setQuery('')
                setFilter(undefined)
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
            selected={current?.id}
            choose={choose}
          />
          {current ? (
            <Details
              compare={lens === 'safety' && !sector.length}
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
          <summary>How to read the colours and counts</summary>
          <p>
            Reviewed category definitions apply to the instruments examined.
            Baseline colours reproduce the reference independently of those
            checks.
          </p>
          {Object.entries(bands).map(([key, [name, , meaning]]) => (
            <p key={key}>
              <b>
                {seed && key === 'none' ? 'Baseline not established' : name}
              </b>{' '}
              ·{' '}
              {seed && key === 'none'
                ? 'No country assignment in the named reference.'
                : meaning}
            </p>
          ))}
          <p>
            Reviewed evidence only. Verified action takes precedence over other
            binding rules, uncertain enforcement and drafts, in that order. A
            proposal cannot replace a reviewed binding law. General privacy and nonbinding guidance are context only. Red describes an
            action under the regime and does not imply enforcement in every
            covered sector. Grey requires a specific minimal-rules or
            state-control finding.
          </p>
          <p>
            Sector filters combine any matching reviewed scope. Unspecified
            sectors and unassessed records appear only under All. General AI
            duties alone do not imply companion coverage. Historical leads never
            determine colour.
          </p>
          <p>
            Counts follow the search. Select a colour to isolate it. The 16 July
            2026 legacy record has 158 markets. Grouping 20 listed EU countries
            into one gives 139 world entries. The EU view shows 20 members in
            the reference and 27 in the reviewed view. US states and DC have
            separate assessments. Neither drilldown adds to world counts.
          </p>
          <p>
            The earlier scores use legal status and severity. They cannot
            establish enforcement history for either lens. Evidence dates vary.
            The assessment date records when the sources were reviewed.
          </p>
        </details>
      </div>
      <section className="directory">
        <h2>Market directory</h2>
        <div className="regions" role="group" aria-label="Directory scope">
          <button aria-pressed={!inventory} onClick={() => setInventory(false)}>
            Map selection
          </button>
          <button aria-pressed={inventory} onClick={() => setInventory(true)}>
            158 baseline markets
          </button>
        </div>
        <p>
          {directory.length} results ·{' '}
          {inventory
            ? 'EU countries share the EU rating. Choosing one opens the EU view.'
            : 'Choose a market to inspect the evidence above.'}
        </p>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Market</th>
                <th>{seed ? '2026 baseline' : 'Assessment'}</th>
                <th>Reviewed scope</th>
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
                          style={{ backgroundColor: bands[r.band][1] }}
                        />
                        {label(r.band, seed)}
                      </span>
                      {seed && (
                        <small>
                          Reviewed · {bands[r.review?.band || 'none'][0]}
                        </small>
                      )}
                    </td>
                    <td>
                      {r.review?.scope || r.related[0]?.status || 'Unverified'}
                      <br />
                      <small>
                        {r.sectors.join(' · ') || 'Sector unspecified'}
                      </small>
                    </td>
                    <td>
                      {r.url ? (
                        <a href={r.url} target="_blank" rel="noreferrer">
                          {r.review?.ref.length === 32
                            ? 'Official source'
                            : r.review?.ref}{' '}
                          ↗
                        </a>
                      ) : r.related.length ? (
                        <a
                          href={r.related[0].url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Context only ↗
                        </a>
                      ) : (
                        '—'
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
