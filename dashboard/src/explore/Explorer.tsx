import {legalReviewDispositions} from './legalReviewDispositions'
import StakeholderSpectrum from './StakeholderSpectrum'
import AuditedSource from './SourceLink'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { bands, markets, lenses } from '../overview/assessments'
import {
  active,
  asOf,
  gameTopics,
  historyFor,
  acceptsActor,
  actorCategories,
  actorCategory,
  categoryForRole,
  isNamedStakeholder,
  namedStakeholders,
  canonicalInstrumentID,
  contextualBundles,
  directory,
  duties,
  events,
  instruments,
  instrumentRelationships,
  laws,
  historical,
  matches,
  members,
  people,
  places,
  related,
  reviewedCorrections,
  reviewedCases,
  reviewedNotes,
  sectors,
  unique,
  weekly,
  weeklyMarkets,
  type Filters,
  type Item,
} from './model'
import Inbox from './Inbox'
import Coverage from './Coverage'
import { detailedLaws, politics, verifiedGovernmentLinks, wordCount } from './reviewedSummaries'
import InlineObligations from './InlineObligations'
import { firstObligationCard } from './obligationModel'
import './explore.css'

const titles: Record<string, string> = {
  markets: 'Markets',
  coverage: 'Coverage audit',
  consultations: 'Consultations',
  legislation: 'Legislative pipeline',
  enforcement: 'Enforcement',
  people: 'Political intelligence',
  inbox: 'Add signal',
  timeline: 'Policy timeline',
  law: 'Instrument',
}
const roleLabel = (role: string) => role === 'Government ministers / executive officials' ? 'Government ministers / minister-level equivalents' : role
const path = (view: string, id = '') =>
  '/explore/' + view + (id ? '/' + encodeURIComponent(id) : '')
function Go({ view, id, label }: { view: string; id: string; label?: string }) {
  const loc = useLocation()
  return (
    <Link
      to={path(view, id)}
      state={{ back: loc.pathname + loc.search, parent: loc.state }}
    >
      {label ||
        directory.get(id) ||
        people.get(id)?.name ||
        instruments.get(id)?.name ||
        id}
    </Link>
  )
}
// Never link an institution as if it were a person.
function Attribution({ e, venue = false }: { e: Item; venue?: boolean }) {
  const a = people.get(e.actor)
  return <>{isNamedStakeholder(a) ? <Go view="people" id={e.actor} /> : a ? <span>{a.name} · Institution / unnamed speaker</span> : <span>{e.venue || 'Speaker not identified'}</span>}{venue && e.venue && e.venue !== a?.name && <small> · Source / venue: {e.venue}</small>}</>
}
function Source({url,label='Source'}:{url:string;label?:string}) {return <AuditedSource url={url} label={label}/> }
function Select({
  label,
  options,
  value,
  on,
}: {
  label: string
  options: (string | string[])[]
  value: string
  on: (s: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value || ''} onChange={(e) => on(e.target.value)}>
        <option value="">All</option>
        {options.map((x) => {
          const [v, l] = typeof x === 'string' ? [x, x] : x
          return (
            <option key={v} value={v}>
              {l}
            </option>
          )
        })}
      </select>
    </label>
  )
}
import { Comparison } from '../overview/Comparison'
function Assessments({ id }: { id: string }) {
  const parent = members.includes(id) ? 'EU' : id.startsWith('US-') ? 'US' : ''
  return (
    <>
      <div className="pair">
        {(['safety', 'ai'] as const).map((l) => {
          const row = markets(
            id.startsWith('US-')
              ? 'us'
              : members.includes(id)
                ? 'eu'
                : id === 'EU'
                  ? 'world'
                  : 'inventory',
            l,
          ).find((x) => x.id === id)
          const a = row?.review
          return (
            <section key={l} className="box">
              <small>
                {lenses[l]} {row?.shared && '· EU layer only'}
              </small>
              {l === 'safety' ? (
                <Comparison id={id} reviewed={row?.band || 'none'} />
              ) : (
                <h3>
                  <i style={{ background: bands[row?.band || 'none'][1] }} />
                  {bands[row?.band || 'none'][0]}
                </h3>
              )}
              {a ? (
                <>
                  <p>{a.why}</p>
                  <small>
                    {a.confidence} confidence · {a.date} · {a.gap}
                  </small>
                  <p>
                    <Source url={row?.url || ''} />{' '}
                    {instruments.has(a.ref) && <Go view="law" id={a.ref} />}
                  </p>
                </>
              ) : (
                <p>Coverage gap. No conclusion about applicable law.</p>
              )}
            </section>
          )
        })}
      </div>
      {parent && (
        <p>
          Showing domestic records separately.{' '}
          <Go
            view="markets"
            id={parent}
            label={'View ' + directory.get(parent) + ' layer →'}
          />
        </p>
      )}
      {['EU', 'US'].includes(id) && (
        <details>
          <summary>
            {id === 'US' ? 'States and DC' : 'Member countries'} · separate
            domestic profiles
          </summary>
          <div className="pills">
            {places
              .filter(([k]) =>
                id === 'EU' ? members.includes(k) : k.startsWith('US-'),
              )
              .map(([k]) => (
                <Go key={k} view="markets" id={k} />
              ))}
          </div>
        </details>
      )}
    </>
  )
}
function ExpandedLaw({ id }: {id:string}) {
  const d = detailedLaws[id]
  if (!d) return null
  const count = wordCount(d.tierNote+' '+d.points.map(p=>p.text+' '+p.provision).join(' '))
  return <section className="box expandedLaw">
    <small>Primary-source review · {d.points.length} key points · {count} words</small>
    <h2>Key obligations</h2><p><b>Scope:</b> {d.scope}</p>
    <p><b>Risk tiers / differentiated applicability:</b> {d.tierNote}</p>
    <ol>{d.points.map((p,i)=><li key={i}><b>{p.sector} · {p.provision}</b><br/>{p.text}</li>)}</ol>
    <p><b>Authority:</b> {d.authority}</p><Source url={d.source} label="Reviewed primary source"/>
    {d.supplemental?.map(x=><p key={x.url}><Source url={x.url} label={x.title}/></p>)}
    <small>Concise paraphrase, not a substitute for the official instrument. Dates and commencement are shown separately.</small>
  </section>
}
function InstrumentLineage({id}:{id:string}) {
  const links=instrumentRelationships.filter(r=>r.instrument===id||r.target===id)
  if(!links.length)return null
  return <section className="box"><h3>Related legislative lineage · not duplicate operative duties</h3>
    {links.map(r=>{
      const target=r.instrument===id?r.target:r.instrument
      return <div key={r.instrument+r.target}><b>{r.type}</b> · {instruments.has(target)?<Go view="law" id={target}/>:target}<p>{r.note}</p><Source url={r.source} label="Official relationship evidence"/></div>
    })}
  </section>
}
function Instrument({ id, rows }: { id: string; rows: Item[] }) {
  if(contextualBundles[id]) return <section className="box"><h2>Legacy collection · not a distinct law</h2><p>The original California package entry combined separate bills with different operative dates. The confirmed instruments are now separately reviewed, without counting the old package as a law. AB853, SB1000 and AB2713 are amendments of the SB942 parent Act. AB979 is contextual public-sector cybersecurity; signed status is reported, detailed official text remains unverified.</p><ul>{contextualBundles[id].map(target=><li key={target}><Go view="law" id={target}/></li>)}</ul></section>
  const h = historical.find((x) => x.id === id)
  const correction = reviewedCorrections[id]
  if (h)
    return (
      <section className="box">
        <Go view="markets" id={h.market} /> · Historical preview · Partial
        coverage
        <h2>
          {h.lens} · {h.sector}
        </h2>
        <p>{h.status}</p>
        <p>
          Status, dates and service applicability are limited to the cited evidence. Unlisted dates and unresolved amendments remain unknown.
        </p>
        {detailedLaws[id] ? <ExpandedLaw id={id}/> : <>
          <h3>{legalReviewDispositions[id]?.label || (h.points.length ? 'Selected requirements · further provision review needed' : 'Scope and evidence')}</h3>{legalReviewDispositions[id]&&<p>{legalReviewDispositions[id].note} <Source url={legalReviewDispositions[id].source} label="Official evidence"/></p>}
          {legalReviewDispositions[id]&&h.points.length>0&&<small>Previously recorded scope / context only, not reviewed binding provisions.</small>}<ol>{h.points.slice(0,10).map(t=><li key={t}>{t}</li>)}</ol>
        </>}
        <InstrumentLineage id={id}/>
        {historyFor(id).length>0&&<details><summary>Consolidated legacy register names</summary>{historyFor(id).map(r=><p key={r.id}>{r.name} · original register reference{r.source_url&&<> · <Source url={r.source_url} label="Original reference"/></>}</p>)}</details>}
        <ul>{(h.context||[]).map(t=><li key={t}>{t}</li>)}</ul>
        <p>{h.evidence}</p>
        {h.deadline && <p>Recorded profile deadline · {h.deadline}</p>}
        <div className="pills">
          {h.sources.map((url, i) => (
            <Source
              key={url}
              url={url}
              label={'Evidence reference ' + (i + 1)}
            />
          ))}
        </div>
      </section>
    )
  const law = laws.find((x) => x.id === id),
    duty = duties[id]
  const date = (pattern: RegExp) =>
    unique(rows.filter((x) => pattern.test(x.stage)).map((x) => x.date)).join(
      ' · ',
    ) || 'Unknown'
  const dates = [
    [
      'Adoption / enactment',
      id === 'EU-DSA-2022'
        ? '2022-10-19'
        : id === 'EU-AIA-2024'
          ? '2024-06-13'
          : date(/signed|^adopted|statute ·|implementing decree/i),
    ],
    ['Publication', date(/^publication$|notified rules/i)],
    [
      'Entry into force',
      id === 'EU-AIA-2024' ? '2024-08-01' : date(/entry into force/i),
    ],
    [
      'Effective / application',
      id === 'EU-AIA-2024'
        ? 'Phased · needs review'
        : date(/effective|general application/i),
    ],
    ['Compliance', date(/compliance/i)],
    ['Consultation opens', date(/consultation opened/i)],
    [
      'Response deadline',
      unique(rows.map((r) => r.deadline)).join(' · ') || 'Unknown',
    ],
  ]
  return (
    <section className="box">
      <Go view="markets" id={instruments.get(id)!.market} /> ·{' '}
      {correction?.status || law?.status.replaceAll('_', ' ') ||
        'Linked reference · status requires review'}{' '}
      {!law && rows[0] && <Source url={rows[0].url} />}{' '}
      {law && (
        <p>
          <small>
            Register references ·{' '}
            {historyFor(id).map((r) => (
              <Source key={r.id} url={r.source_url || ''} label={r.id} />
            ))}
          </small>
        </p>
      )}
      <ExpandedLaw id={id}/>
      <InstrumentLineage id={id}/>
      {correction && <section className="box"><small>Reviewed historical supplement · original status and dates may need correction</small><h2>{correction.title}</h2><p>{correction.status}</p>{!detailedLaws[id]&&<ol>{correction.points.slice(0,10).map(t=><li key={t}>{t}</li>)}</ol>}<p>{correction.evidence}</p><ul>{correction.context.map(t=><li key={t}>{t}</li>)}</ul><div className="pills">{correction.sources.map((url,i)=><Source key={url} url={url} label={'Evidence '+(i+1)}/>)}</div></section>}
      {!detailedLaws[id] && <h2>Obligations · initial coverage</h2>}
      {!detailedLaws[id] && (duty ? (
        <>
          <b>{duty.basis}</b>
          <ol>{duty.points.slice(0,10).map(x=><li key={x}>{x}</li>)}</ol>
          <small>Further provision-level review needed.</small>
        </>
      ) : (
        <p>{correction ? 'See reviewed supplement above; further provision-level review needed.' : 'Needs provision review. No binding duty asserted here.'}</p>
      ))}
      <p>
        <b>Scope</b> ·{' '}
        {duty?.scope ||
          law?.service_type_ids.join(', ').replaceAll('_', ' ') ||
          'Unknown'}
      </p>
      <p>
        <b>Responsible authority</b> · {duty?.authority || 'Unknown'}
      </p>
      {rows.some((x) => isNamedStakeholder(people.get(x.actor))) && (
        <p>
          Related stakeholders ·{' '}
          {unique(rows.filter(e => isNamedStakeholder(people.get(e.actor))).map((e) => e.actor)).map((k) => (
            <Go key={k} view="people" id={k} />
          ))}
        </p>
      )}
      <div className="dates">
        {dates.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <small>
        Register dates are historical leads unless checked. Passage alone does
        not establish commencement.
      </small>
    </section>
  )
}
function Entry({ e, deadline = false, expandObligations = false }: { e: Item; deadline?: boolean; expandObligations?: boolean }) {
  const links = related(e)
  const digest = politics[e.id]
  const note = reviewedNotes[e.id]
  const isGovResponse = (x:Item) => !!verifiedGovernmentLinks[x.id]?.length || (x.kind === 'Response' && /government respondent|minister|secretary of state|government|parliamentary secretary/i.test(x.role) && !/witness/i.test(x.role))
  const political = (['Question','Statement','Response','Committee','Debate'].includes(e.kind) && !!e.actor) || isGovResponse(e)
  const groupItems = e.group ? events.filter(x => x.group === e.group) : []
  const debateGroup=groupItems.some(x=>x.kind==='Statement'||x.kind==='Debate')
  return (
    <article className="entry">
      <div className="when">
        <b>{deadline ? e.deadline : e.date || 'Date unknown'}</b>
        <small>{deadline ? 'Response deadline' : e.kind}</small>
        <Go view="markets" id={e.market} />
      </div>
      <div className="body">
        <div className="pills">
          <span>{deadline ? 'Deadline' : e.stage || 'Stage unknown'}</span>
          {e.priority && <span className="hot">High priority</span>}
          <small>{e.origin}</small>
          {e.deadline && <b>Due {e.deadline}</b>}
        </div>
        <h3>{e.title}</h3>
        {(e.actor || e.venue) && (
          <p>
            <Attribution e={e} venue /> · {e.role}
          </p>
        )}
        {political ? <section className="politicalDigest"><small>{isGovResponse(e)?(isNamedStakeholder(people.get(e.actor))?'Government response':'Government response · institutional attribution'):isNamedStakeholder(people.get(e.actor))?'Stakeholder commentary':'Institutional statement / record'} · {digest?digest.basis:'Initial summary · expansion pending'}</small><p>{digest?.text || e.summary || 'No verified description yet.'}</p>{digest && <Source url={digest.source} label="Reviewed source"/>}</section> : e.summary && !note?.points?.length && <p>{e.summary}</p>}
        {!deadline && <InlineObligations event={e} expanded={expandObligations}/> }
        {note && <section className="reply"><p>{note.text}</p>{note.url&&<Source url={note.url}/>}<ul>{note.points?.map(t=><li key={t}>{t}</li>)}</ul></section>}
        {e.citations && (
          <details>
            <summary>Historical evidence · {e.topic}</summary>
            {e.citations.map((url, i) => (
              <p key={url}>
                <Source url={url} label={'Evidence reference ' + (i + 1)} />
              </p>
            ))}
          </details>
        )}
        {e.kind === 'Committee' && !e.id.startsWith('CA-45-1-CHPC-18') && (
          <Link to="/explore/timeline?market=CA&topic=ETHI">
            See hearing participants →
          </Link>
        )}
        {(e.addressee||e.requestedAction||e.issueFocus?.length) && <section className="reply"><strong>Specific policy scrutiny</strong>{e.issueFocus?.length ? <p><b>Issue focus:</b> {e.issueFocus.join(' · ')}</p>:null}{e.addressee&&<p><b>Addressee:</b> {e.addressee}</p>}{e.requestedAction&&<p><b>Requested action / clarification:</b> {e.requestedAction}</p>}{e.positionRationale&&<p><b>Rationale:</b> {e.positionRationale}</p>}</section>}
        {e.proposition && (
          <p>
            <strong>{e.proposition}</strong> {e.stance && '· ' + e.stance}
          </p>
        )}
        {isNamedStakeholder(people.get(e.actor)) && !e.stance && (
          <small>{e.kind==='Question'?'Question / scrutiny · no assumed stance':digest?'Source-reviewed commentary · no categorical stance assigned':'Position unclassified'}</small>
        )}
        {groupItems.length > 1 && (
          <p>
            {debateGroup ? 'Debate contributions · collective reply where verified' : 'Shared reply text · '+groupItems.filter(x=>x.kind==='Question').length+' questions'}
          </p>
        )}
        {e.cues.length > 0 && (
          <details>
            <summary>Games topic cues · {e.cues.length}</summary>
            <p>{e.cues.join(' · ')}</p>
            <small>
              For discovery only. Check each topic against the source.
            </small>
          </details>
        )}
        {e.delay && <b> {e.delay}</b>}
        {links.map((x) => (
          <div className="reply" key={x.id}>
            <small>
              {isGovResponse(x) ? 'Government response' : x.kind === 'Committee'
                ? x.target
                  ? 'Witness reply'
                  : 'Committee question'
                : x.target
                  ? (isGovResponse(x) ? 'Government response' : x.kind==='Response' && /legislator/i.test(x.role) ? 'Legislative reply · not a government response' : 'Linked reply · respondent role unverified')
                  : x.kind==='Statement'||x.kind==='Debate' ? 'Related debate contribution' : 'Original question'}{' '}
              · {x.date} {x.delay}
            </small>
            <br />
            <Attribution e={x} /> · {politics[x.id]?.text || x.summary || x.title}{' '}
            <Source url={politics[x.id]?.source || x.url} />
            {!politics[x.id]&&<small> · Initial summary</small>}
          </div>
        ))}
        {e.kind === 'Question' && !links.some(isGovResponse) && (
          <p>
            {e.stage === 'unanswered'
              ? 'Unanswered at capture'
              : 'No verified government response located'}
          </p>
        )}
        <div className="pills">
          {e.instrument && (
            <Go
              view="law"
              id={e.instrument}
              label={'Instrument · ' + instruments.get(e.instrument)?.name}
            />
          )}
          {e.relatedInstrument && !e.instrument && <Go view="law" id={e.relatedInstrument} label={'Related instrument · '+(instruments.get(e.relatedInstrument)?.name||e.relatedInstrument)} />}
          <Source url={e.url} />
        </div>
        <small>
          {e.topic} · {e.sectors.join(' / ') || 'Sector unspecified'}{' '}
          {e.observed && ' · Observed ' + e.observed}{' '}
          {e.span && ' · Ref ' + e.span}
        </small>
      </div>
    </article>
  )
}
export default function Explorer() {
  const { view = 'markets', id: rawID = '' } = useParams(),
    loc = useLocation(), id = view==='law' ? canonicalInstrumentID(rawID) : rawID
  const [params, set] = useSearchParams(),
    f: Filters = Object.fromEntries(params)
  const [limit, more] = useState(24)
  useEffect(() => {
    more(24)
  }, [loc.search, loc.pathname])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  const update = (key: string, value: string) => {
    const p = new URLSearchParams(params)
    if (key === 'market') {
      p.delete('instrument')
      p.delete('stage')
      p.delete('role')
    }
    if (key === 'week' && value && !weeklyMarkets.has(f.market))
      p.delete('market')
    if (value) p.set(key, value)
    else p.delete(key)
    set(p, { replace: true })
  }
  const attribution = people.get(id)
  const actor = isNamedStakeholder(attribution) ? attribution : undefined,
    law = instruments.get(id),
    place = directory.get(id)
  const market = place ? id : actor?.market || law?.market || f.market
  const title = place || actor?.name || law?.name || titles[view]
  const base = events.flatMap((e):Item[]=>{
    if(e.id==='MY-SOCIAL-2026-MS-2')return [{...e,kind:'Milestone',stage:'General implementation · effective',summary:'Both CPC and RMC came into force on 1 June 2026. This is general implementation, not a platform-specific enforcement decision.',url:'https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/MEDIA-STATEMENT_MCMC-INTRODUCES-NEW-ONLINE-SAFETY-CODES-220526.pdf'}]
    if(e.kind==='Enforcement') {
      const c=reviewedCases[e.id]
      if(c?.decision==='policy_only') return [{...e,kind:'Milestone',stage:'General implementation · '+(c.reason||''),summary:c.reason||e.summary}]
      if(c?.decision!=='include')return []
      return [{...e,market:c.jurisdiction||e.market,title:c.subject&&!e.title.includes(c.subject)?c.subject+' · '+e.title:e.title}]
    }
    if(e.id==='MS-46340330')return []
    if(e.id==='CA-C34-2026-MS-2')return [{...e,title:'Predecessor bill C-63 · lapsed',stage:'Prior session'}]
    if(e.id==='375f267ebdb5647ea93fc8811cd10695'&&!f.week)return [{...e,date:'2026-12-16',stage:'Introduced · House'}]
    if(e.id==='MY-CPC-2026-MS-1')return [{...e,stage:'Published code',url:'https://www.mcmc.gov.my/skmmgovmy/media/General/pdf2/MEDIA-STATEMENT_MCMC-INTRODUCES-NEW-ONLINE-SAFETY-CODES-220526.pdf',origin:'Register · official publication confirmed'}]
    if(e.id==='AE-CR-106-2026-MS-1')return [{...e,stage:'Legacy date · requires confirmation',origin:'Original register · recheck publication and transition'}]
    if(e.instrument==='MX-EDS-2026')return [{...e,stage:e.id.endsWith('MS-1')?'Signed and published':e.id.endsWith('MS-2')?'Effective':'Compliance reporting deadline (derived)',url:'https://dof.gob.mx/nota_detalle.php?codigo=5801237&fecha=14%2F10%2F2026',origin:'Register · dates verified against DOF'}]
    if(e.id==='AE-FD-26-2025-MS-1')return [{...e,summary:'Regularization period of up to one year, subject to extension. Enforcement date unverified.'}]
    return [e]
  }).filter(
    (e) =>
      (!market || e.market === market) &&
      (!actor || e.actor === id) &&
      (!law || e.instrument === id) &&
      (view === 'consultations'
        ? ['Consultation', 'Deadline'].includes(e.kind)
        : view === 'legislation'
          ? e.kind === 'Legislation'
          : view === 'enforcement'
            ? e.kind === 'Enforcement'
            : true),
  )
  const rows = base.filter(
    (e) =>
      (matches(e, f) ||
        (view === 'consultations' &&
          e.deadline &&
          matches({ ...e, date: e.deadline }, f))) &&
      (!f.open || active(e)) &&
      (!f.week || weekly(e)) &&
      (!f.high || e.priority),
  )
  const timeline = rows.map((e) => ({ e, deadline: false, date: e.date }))
  if (!['consultations', 'people', 'enforcement'].includes(view) && !f.week)
    for (const e of base)
      if (
        e.deadline &&
        !base.some(x=>x.kind==='Deadline' && x.instrument && x.instrument===e.instrument && x.date===e.deadline) &&
        matches({ ...e, date: e.deadline }, f) &&
        (!f.high || e.priority)
      )
        timeline.push({ e, deadline: true, date: e.deadline })
  timeline.sort((a, b) =>
    view === 'consultations'
      ? (a.e.deadline || '9999').localeCompare(b.e.deadline || '9999')
      : f.order
        ? (a.date || '9999').localeCompare(b.date || '9999')
        : b.date.localeCompare(a.date),
  )
  const directoryOnly = view === 'markets' && !id
  const personList = !!place || (view === 'people' && !actor)

  const actors = namedStakeholders()
    .filter(
      (a) =>
        (!market || a.market === market) &&
        acceptsActor(a, f) &&
        (!Object.keys(f).some((k) =>
          [
            'role',
            'topic',
            'game',
            'from',
            'until',
            'stance',
            'sectors',
            'instrument',
            'stage',
            'q',
            'high',
            'kind',
            'week',
          ].includes(k),
        ) ||
          rows.some((e) => e.actor === a.id)),
    )
    .sort((a, b) => a.name.localeCompare(b.name))
  const selected =
    personList && (f.person || f.type || f.party)
      ? timeline.filter((t) => actors.some((a) => a.id === t.e.actor))
      : timeline
  const shown = f.group
    ? [...selected].sort((a, b) =>
        (instruments.get(a.e.instrument)?.name || '~').localeCompare(
          instruments.get(b.e.instrument)?.name || '~',
        ),
      )
    : selected
  const expandedObligations = firstObligationCard(shown.filter(x => !x.deadline).map(x => x.e))
  const select = (
    key: string,
    label: string,
    options: (string | string[])[],
  ) => (
    <Select
      label={label}
      value={f[key]}
      options={options}
      on={(v) => update(key, v)}
    />
  )
  const input = (key: string, label: string, type = 'search') => (
    <label>
      {label}
      <input
        type={type}
        value={f[key] || ''}
        onChange={(e) => update(key, e.target.value)}
      />
    </label>
  )
  const toggle = (key: string, label: string) => (
    <button
      aria-pressed={!!f[key]}
      onClick={() => update(key, f[key] ? '' : '1')}
    >
      {label}
    </button>
  )
  const previewRegs = historical.filter((r) =>
    rows.some((e) => e.instrument === r.id),
  )
  const regs = laws.filter(
    (r) =>
      (!market || r.jurisdiction_id === market) &&
      (!f.instrument || f.instrument === r.id) &&
      (!Object.keys(f).some((key) =>
        [
          'stage',
          'topic',
          'game',
          'from',
          'until',
          'role',
          'stance',
          'kind',
          'sectors',
          'high',
        ].includes(key),
      ) ||
        shown.some((x) => x.e.instrument === r.id)) &&
      (!f.q ||
        historyFor(r.id)
          .flatMap((x) => [x.id, x.name])
          .join(' ')
          .toLowerCase()
          .includes(f.q.toLowerCase())),
  )
  const results = places.filter(([key, name]) =>
    (name + ' ' + key).toLowerCase().includes((f.q || '').toLowerCase()),
  )
  if (id && !place && !actor && !law)
    return (
      <Link to="/explore/markets">Unknown profile · Return to markets</Link>
    )
  return (
    <div className="explore">
      {loc.state?.back?.startsWith('/explore/') && (
        <Link to={loc.state.back} state={loc.state.parent}>
          ← Back to results
        </Link>
      )}
      <div className="kicker">
        Archive snapshot · {asOf} · Evidence review ·{' '}
        {id
          ? view === 'law'
            ? 'Instrument'
            : actor
              ? 'Stakeholder'
              : 'Market profile'
          : 'Research workspace'}
      </div>
      <h1>{title}</h1>
      <p className="monitoring">Initial source-reviewed baseline · Priority-market coverage is partial and not certified. Unknown does not mean unregulated.</p>
      {view==='enforcement'&&<p className="monitoring">Platform/provider actions only · Investigations and interim measures included; individual cases and broadcast television excluded.</p>}
      {view === 'coverage' ? <Coverage/> : view === 'inbox' ? (
        <Inbox />
      ) : directoryOnly ? (
        <>
          <p>
            158 baseline markets · 50 US states + DC · EU framework and
            additional jurisdictions
          </p>
          {input('q', 'Find a market by name or code')}
          <div className="cards">
            {results.map(([k, n]) => (
              <Link key={k} to={path('markets', k)}>
                <small>
                  {k} · {laws.filter((l) => l.jurisdiction_id === k).length}{' '}
                  instruments
                  {historical.some((h) => h.market === k) &&
                    ' · ' +
                      historical.filter((h) => h.market === k).length +
                      ' historical previews'}
                </small>
                <h3>{n} →</h3>
              </Link>
            ))}
          </div>
          {!results.length && <p>No market matches.</p>}
        </>
      ) : (
        <>
          {place && (
            <>
              <p className="monitoring">
                {weeklyMarkets.has(id)
                  ? 'Weekly priority market · seven-day window'
                  : 'Historical directory · outside weekly scope'}
                {['NP', 'TH'].includes(id) &&
                  ' · Partial source coverage. Some parliamentary records remain inaccessible.'}
              </p>
              <Assessments id={id} />
            </>
          )}
          {law && <Instrument id={id} rows={base} />}
          {actor && (
            <section className="box">
              <Go view="markets" id={actor.market} /> · {roleLabel(actorCategory(actor))} · Tenure
              boundaries unknown
              <h3>Recorded roles</h3>
              <small>
                Dates identify source records or observations. They do not
                establish appointment dates.
              </small>
              {unique(
                actor.roles.map((r) =>
                  [roleLabel(categoryForRole(r, actor.market)), r.role, r.office, r.party].filter(Boolean).join(' · '),
                ),
              ).map((s) => {
                const history = actor.roles.filter(
                  (r) =>
                    [roleLabel(categoryForRole(r, actor.market)), r.role, r.office, r.party].filter(Boolean).join(' · ') ===
                    s,
                )
                return (
                  <p key={s}>
                    {s}{' '}
                    {history.map((r) => (
                      <Source
                        key={r.id}
                        url={r.url}
                        label={r.date || 'Evidence'}
                      />
                    ))}
                  </p>
                )
              })}
              <h3>Reviewed positions by topic</h3>
              {rows.some(e=>e.stance||politics[e.id]) ? unique(rows.filter(e=>e.stance||politics[e.id]).map(e=>e.proposition||e.topic||'Other policy issues')).map((topic,index)=>(
                <details key={topic} open={index===0}>
                  <summary>{topic} · {rows.filter(e=>(e.proposition||e.topic||'Other policy issues')===topic&&(e.stance||politics[e.id])).length} reviewed records</summary>
                  {rows.filter(e=>(e.proposition||e.topic||'Other policy issues')===topic&&(e.stance||politics[e.id])).sort((a,b)=>b.date.localeCompare(a.date)).map(e=>(
                    <div key={e.id} className="reply">
                      <small>{e.date} · {e.kind==='Question'?'Question / scrutiny · no assumed stance':e.kind==='Response'?'Government response':e.kind}</small>
                      {e.stance&&<p><b>{e.stance}</b></p>}
                      <p>{politics[e.id]?.text||e.summary||e.title}</p>
                      <Source url={politics[e.id]?.source||e.url}/>
                    </div>
                  ))}
                </details>
              )) : <p>No reviewed proposition or policy commentary in this selection. Questions and mentions do not imply a stance.</p>}
            </section>
          )}
          {place && (
            <div className="pills">
              {['consultations', 'legislation', 'enforcement', 'people'].map(
                (v) => (
                  <Link key={v} to={path(v) + '?market=' + id}>
                    {titles[v]} →
                  </Link>
                ),
              )}
            </div>
          )}
          <div className="box filters">
            <div className="fields">
              {!id &&
                select(
                  'market',
                  'Market',
                  f.week
                    ? places.filter(([k]) => weeklyMarkets.has(k))
                    : places,
                )}
              {input('q', 'Search history')}
              {input('topic', 'Topic or proposition')}
              {select('game', 'Games topic · review cues', gameTopics)}
              {!law &&
                select(
                  'instrument',
                  'Instrument',
                  Array.from(instruments)
                    .filter(([, r]) => !market || r.market === market)
                    .map(([k, r]) => [k, r.name]),
                )}
              {select('stage', 'Stage', unique(base.map((e) => e.stage)))}
              {input('from', 'From', 'date')}
              {input('until', 'Through', 'date')}
            </div>
            <div className="pills">
              {sectors.map((s) => {
                const selected = f.sectors?.split(',') || []
                return (
                  <button
                    key={s}
                    aria-pressed={selected.includes(s)}
                    onClick={() =>
                      update(
                        'sectors',
                        (selected.includes(s)
                          ? selected.filter((x) => x !== s)
                          : [...selected, s]
                        ).join(','),
                      )
                    }
                  >
                    {s}
                  </button>
                )
              })}
              {view === 'consultations' && toggle('open', 'Open at snapshot')}
              {toggle('high', 'High priority')}
              {view === 'timeline' &&
                toggle('week', 'Weekly priority · key markets')}
              {view !== 'consultations' && toggle('order', 'Oldest first')}
              {!law && toggle('group', 'Group by instrument')}
              <button onClick={() => set({})}>Clear filters</button>
            </div>
            <details open={view === 'people'}>
              <summary>Event and attribution filters</summary>
              <div className="fields">
                {select('kind', 'Event', unique(base.map((e) => e.kind)))}
                {select(
                  'role',
                  'Role at event',
                  unique(base.map((e) => e.role)),
                )}
                {select(
                  'stance',
                  'Position',
                  unique(base.map((e) => e.stance)),
                )}
              </div>
            </details>
          </div>
          {(place || view === 'legislation') && (
            <details open={!!place} className="box">
              <summary>
                Register · {regs.length} profiles
                {previewRegs.length > 0 &&
                  ' · ' + previewRegs.length + ' historical previews'}
              </summary>
              {previewRegs.length > 0 && (
                <>
                  <p>
                    Partial historical coverage · Each profile identifies its
                    reviewed status, scope and unresolved evidence. Reviewed map
                    assessments remain separate from the original baseline.
                  </p>
                  {previewRegs.map((h) => (
                    <p key={h.id}>
                      <Go view="law" id={h.id} /> · {h.lens} · {h.status}
                    </p>
                  ))}
                </>
              )}
              {regs.map((r) => (
                <p key={r.id}>
                  <Go view="law" id={r.id} /> · {r.status.replaceAll('_', ' ')}
                </p>
              ))}
            </details>
          )}
          {market && (place || (view==='people' && !actor)) && <StakeholderSpectrum key={market} market={market}/>}
          {personList && (
            <section className="box">
              <h2>Stakeholders · {actors.length}</h2>
              <div className="fields">
                {input('person', 'Find a named stakeholder')}
                {select(
                  'type',
                  'Stakeholder role',
                  actorCategories.map(c => [c, roleLabel(c)]),
                )}
                {select(
                  'party',
                  'Party',
                  unique(
                    namedStakeholders().flatMap((x) =>
                      x.roles.map((r) => r.party),
                    ),
                  ),
                )}
              </div>
              <p className="stakeholderNote">Named people only. Institutions and legislative chambers remain in source attribution and linked government responses. Minister-level equivalents (such as European Commissioners) are grouped with government ministers; other appointed officials are listed separately. Roles reflect dated source observations, not confirmed current tenure.</p>
              {actorCategories.map(category => {
                const group = actors.filter(a => (actorCategories.includes(f.type as typeof actorCategories[number]) ? f.type : actorCategory(a)) === category)
                return group.length ? <details className="stakeholderGroup" key={category} open>
                  <summary><strong>{roleLabel(category)}</strong> · {group.length}</summary>
                  <div className="roster">
                {group.map((a) => (
                  <Link
                    key={a.id}
                    to={path('people', a.id)}
                    state={{
                      back: loc.pathname + loc.search,
                      parent: loc.state,
                    }}
                  >
                    <strong>{a.name} →</strong>
                    <small>
                      {a.market} · {a.roles.slice().sort((x,y)=>y.date.localeCompare(x.date))[0]?.office || a.roles.at(-1)?.role} ·{' '}
                      {base.filter((x) => x.actor === a.id).length} records
                    </small>
                  </Link>
                ))}
                  </div>
                </details> : null
              })}
              {actors.length === 0 && <p>No named stakeholders match these filters.</p>}
            </section>
          )}
          <h2>
            {view === 'consultations'
              ? 'Response calendar'
              : 'History and upcoming dates'}{' '}
            · {shown.length}
          </h2>
          <p>
            Snapshot on {asOf}. Preview items await review. High priority
            indicates review relevance.{' '}
            {view === 'consultations' &&
              'Date filters match the recorded event or its response deadline.'}{' '}
            {f.week &&
              'Seven completed UTC days before the snapshot. Includes two preview opening-date corrections. Undated items excluded.'}
          </p>
          {shown.slice(0, limit).map(({ e, deadline }, i) => (
            <div key={e.id + deadline}>
              {f.group &&
                (!i || shown[i - 1].e.instrument !== e.instrument) && (
                  <h3>
                    {e.instrument ? (
                      <Go view="law" id={e.instrument} />
                    ) : (
                      'Other developments'
                    )}
                  </h3>
                )}
              <Entry e={e} deadline={deadline} expandObligations={expandedObligations.has(e.id)} />
            </div>
          ))}
          {!shown.length && (
            <p className="box">
              No matching captured records. Source coverage is incomplete.
            </p>
          )}
          {shown.length > limit && (
            <button onClick={() => more(limit + 40)}>Show more records</button>
          )}
        </>
      )}
    </div>
  )
}
