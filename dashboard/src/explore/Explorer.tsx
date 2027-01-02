import { regionOptions, matchesRegion } from '../data/regions'
import {legalReviewDispositions} from './legalReviewDispositions'
import StakeholderSpectrum from './StakeholderSpectrum'
import StakeholderRings from './StakeholderRings'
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
  canonicalActorID,
  contextualBundles,
  directory,
  duties,
  events,
  instruments,
  instrumentRelationships,
  laws,
  historical,
  matches,
  matchesMarket,
  associatedMarkets,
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
import { detailedLaws, politics, verifiedGovernmentLinks, versionedLawDuties } from './reviewedSummaries'
import InlineObligations from './InlineObligations'
import { firstObligationCard } from './obligationModel'
import {groupRegulatoryRows,type PresentationGroup} from './instrumentViews'
import reviewSnapshot from './developmentReviewSnapshot.json'
import { displayStage, displayPolicyText, displayTierNote, displayProse, formatUSDate, legalQualifications } from './presentation'
import './explore.css'

const titles: Record<string, string> = {
  markets: 'Markets',
  coverage: 'Coverage audit',
  consultations: 'Consultations',
  legislation: 'Legislation',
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
                  <p>{displayPolicyText(a.why)}</p>
                  <small>{a.confidence} confidence · {formatUSDate(a.date)}</small>
                  <p>
                    <Source url={row?.url || ''} />{' '}
                    {instruments.has(a.ref) && <Go view="law" id={a.ref} />}
                  </p>
                </>
              ) : (
                <p>Regulatory status not established.</p>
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
  return <section className="box expandedLaw">
    <h2>{legalReviewDispositions[id]?.label || "Key obligations"}</h2>{legalReviewDispositions[id]&&<p>{displayPolicyText(legalReviewDispositions[id].note)}</p>}<p><b>Scope:</b> {displayProse(d.scope)}</p>
    <p><b>Risk tiers / differentiated applicability:</b> {displayTierNote(d.tierNote)}</p>
    <ol>{d.points.map((p,i)=><li key={i}><b>{p.sector} · {displayProse(p.provision)}</b><br/>{displayPolicyText(p.text)}</li>)}</ol>
    <p><b>Authority:</b> {d.authority}</p><Source url={d.source} label={legalReviewDispositions[id] ? "Reviewed scope source" : "Official instrument"}/>
    {d.supplemental?.map(x=><p key={x.url}><Source url={x.url} label={x.title}/></p>)}
  </section>
}
function InstrumentLineage({id}:{id:string}) {
  const links=instrumentRelationships.filter(r=>r.instrument===id||r.target===id)
  if(!links.length)return null
  return <section className="box"><h3>Related legislation</h3>
    {links.map(r=>{
      const target=r.instrument===id?r.target:r.instrument
      return <div key={r.instrument+r.target}><b>{r.type}</b> · {instruments.has(target)?<Go view="law" id={target}/>:target}<p>{displayPolicyText(r.note)}</p><Source url={r.source} label="Official relationship evidence"/></div>
    })}
  </section>
}
function Instrument({ id, rows }: { id: string; rows: Item[] }) {
  if(contextualBundles[id]) return <section className="box"><h2>California legislative package</h2><p>Separate bills with different operative dates. AB853, SB1000 and AB2713 are amendments of the SB942 parent Act. AB979 is contextual public-sector cybersecurity; signed status is reported, detailed official text remains unverified.</p><ul>{contextualBundles[id].map(target=><li key={target}><Go view="law" id={target}/></li>)}</ul></section>
  const h = historical.find((x) => x.id === id)
  const correction = reviewedCorrections[id]
  if (h)
    return (
      <section className="box">
        <Go view="markets" id={h.market} />
        <h2>
          {h.lens} · {h.sector}
        </h2>
        <p>{displayStage(h.status)}</p>
        {detailedLaws[id] ? <ExpandedLaw id={id}/> : <>
          {h.scope && <p><b>Scope:</b> {displayProse(h.scope)}</p>}
          <h3>{legalReviewDispositions[id]?.label || (h.points.length ? 'Selected requirements' : 'Scope')}</h3>{legalReviewDispositions[id]&&<p>{displayPolicyText(legalReviewDispositions[id].note)} <Source url={legalReviewDispositions[id].source} label="Official evidence"/></p>}
          {legalReviewDispositions[id]&&h.points.length>0&&<small>Context only; binding provisions not established.</small>}<ol>{h.points.slice(0,10).map(t=><li key={t}>{displayPolicyText(t)}</li>)}</ol>
        </>}
        <InstrumentLineage id={id}/>
        {unique([...(h.context||[]).map(displayPolicyText),...legalQualifications(h.evidence)]).filter(Boolean).map((t,i)=><p key={i}>{t}</p>)}
        {h.deadline && <p>Response deadline · {formatUSDate(h.deadline)}</p>}
        <div className="pills">
          {h.sources.map((url, i) => (
            <Source
              key={url}
              url={url}
              label={'Source ' + (i + 1)}
            />
          ))}
        </div>
      </section>
    )
  const law = laws.find((x) => x.id === id),
    duty = duties[id]
  const date = (pattern: RegExp) =>
    unique(rows.filter((x) => pattern.test(x.stage)).map((x) => formatUSDate(x.date))).join(
      ' · ',
    ) || 'Unknown'
  const dates = [
    [
      'Adoption / enactment',
      id === 'EU-DSA-2022'
        ? 'October 19, 2022'
        : id === 'EU-AIA-2024'
          ? 'June 13, 2024'
          : date(/signed|^adopted|statute ·|implementing decree/i),
    ],
    ['Publication', date(/^publication$|notified rules/i)],
    [
      'Entry into force',
      id === 'EU-AIA-2024' ? 'August 1, 2024' : date(/entry into force/i),
    ],
    [
      'Effective / application',
      id === 'EU-AIA-2024'
        ? 'Phased'
        : date(/effective|general application/i),
    ],
    ['Compliance', date(/compliance/i)],
    ['Consultation opens', date(/consultation opened/i)],
    [
      'Response deadline',
      unique(rows.map((r) => formatUSDate(r.deadline))).join(' · ') || 'Unknown',
    ],
  ]
  return (
    <section className="box">
      <Go view="markets" id={instruments.get(id)!.market} /> ·{' '}
      {correction?.status || law?.status.replaceAll('_', ' ') ||
        'Status not established'}{' '}
      {!law && rows[0] && <Source url={rows[0].url} />}{' '}
      {law && (
        <p>
          <small>
            Sources ·{' '}
            {historyFor(id).map((r) => (
              <Source key={r.id} url={r.source_url || ''} label={r.name} />
            ))}
          </small>
        </p>
      )}
      <ExpandedLaw id={id}/>
      <InstrumentLineage id={id}/>
      {correction && <section className="box"><h2>{correction.title}</h2><p>{displayStage(correction.status)}</p>{!detailedLaws[id]&&<ol>{correction.points.slice(0,10).map(t=><li key={t}>{displayPolicyText(t)}</li>)}</ol>}{unique([...correction.context.map(displayPolicyText),...legalQualifications(correction.evidence)]).filter(Boolean).map((t,i)=><p key={i}>{t}</p>)}<div className="pills">{correction.sources.map((url,i)=><Source key={url} url={url} label={'Evidence '+(i+1)}/>)}</div></section>}
      {!detailedLaws[id] && <h2>Obligations</h2>}
      {!detailedLaws[id] && (duty ? (
        <>
          <ol>{duty.points.slice(0,10).map(x=><li key={x}>{displayPolicyText(x)}</li>)}</ol>
          <small>Selected provisions.</small>
        </>
      ) : (
        <p>{correction ? 'See provisions above.' : 'Binding obligations not established.'}</p>
      ))}
      {!detailedLaws[id] && <>
        <p>
          <b>Scope:</b>{' '}
          {displayProse(duty?.scope ||
            law?.service_type_ids.join(', ').replaceAll('_', ' ') ||
            'Unknown')}
        </p>
        <p>
          <b>Responsible authority:</b> {duty?.authority || 'Unknown'}
        </p>
      </>}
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
    </section>
  )
}
function InstrumentGroup({ group }: {group:PresentationGroup}) {
  const id=group.instrument, h=historical.find(p=>p.id===id), l=laws.find(p=>p.id===id)
  const current = group.rows.find(r=>!r.deadline && r.date<=asOf) || group.rows[0]
  const seenVersions=new Set<string>()
  const seenDescriptions=new Set<string>()
  return <article className="entry instrumentGroup">
    <div className="when"><Go view="markets" id={current.e.market}/><small>One instrument</small><b>{group.rows.length} milestone{group.rows.length===1?'':'s'}</b></div>
    <div className="body"><h3><Go view="law" id={id}/></h3>
      <p>{displayStage(h?.status || l?.status.replaceAll('_',' ') || current.e.stage)}</p>
      {detailedLaws[id] ? <ExpandedLaw id={id}/> : <InlineObligations event={current.e} expanded/>}
      <details className="instrumentMilestones"><summary>Legislative timeline · {group.rows.length} dated record{group.rows.length===1?'':'s'}</summary>
        <ol>{group.rows.map(({e,deadline,date})=>{
          const version=versionedLawDuties[e.id]
          const showVersion=!!version&&!deadline&&!seenVersions.has(version.source)
          if(showVersion)seenVersions.add(version.source)
          const description=displayPolicyText(e.summary)
          const showDescription=!!description&&!seenDescriptions.has(description)
          if(showDescription)seenDescriptions.add(description)
          return <li key={e.id+String(deadline)}>
            <b>{formatUSDate(date)||'Date unknown'}</b> · {deadline?'Response deadline':displayStage(e.stage)}
            {showDescription && <p>{description}</p>}
            <Source url={e.url} label="Milestone source"/>
            {showVersion&&<details><summary>Version-specific provisions</summary><InlineObligations event={e} expanded/></details>}
          </li>
        })}</ol>
      </details><p><Go view="law" id={id} label="Full instrument history and related records →"/></p>
    </div>
  </article>
}
function Entry({ e, deadline = false, expandObligations = false, suppressObligations = false, showVersion = false }: { e: Item; deadline?: boolean; expandObligations?: boolean; suppressObligations?: boolean; showVersion?: boolean }) {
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
        <b>{formatUSDate(deadline ? e.deadline : e.date) || 'Date unknown'}</b>
        <small>{deadline ? 'Response deadline' : e.kind}</small>
        <Go view="markets" id={e.market} />
        {associatedMarkets(e).filter(m=>m!==e.market).map(m=><small key={m}><Go view="markets" id={m}/></small>)}
      </div>
      <div className="body">
        <div className="pills">
          <span>{deadline ? 'Deadline' : displayStage(e.stage) || 'Stage unknown'}</span>
          {e.priority && <span className="hot">High priority</span>}
          {e.deadline && <b>Due {formatUSDate(e.deadline)}</b>}
        </div>
        <h3>{e.title}</h3>
        {(e.actor || e.venue) && (
          <p>
            <Attribution e={e} venue /> · {e.role}
          </p>
        )}
        {political ? <section className="politicalDigest"><small>{isGovResponse(e)?(isNamedStakeholder(people.get(e.actor))?'Government response':'Government response · institutional attribution'):isNamedStakeholder(people.get(e.actor))?'Stakeholder commentary':'Institutional statement / record'}</small><p>{displayPolicyText(digest?.text || e.summary) || 'No verified description available.'}</p>{digest && <Source url={digest.source} label="Source"/>}</section> : e.summary && !note?.points?.length && <p>{displayPolicyText(e.summary)}</p>}
        {!deadline && !suppressObligations && <InlineObligations event={e} expanded={expandObligations}/> }
        {!deadline&&suppressObligations&&showVersion&&<details><summary>Version-specific provisions</summary><InlineObligations event={e} expanded/></details>}
        {note && <section className="reply"><p>{displayPolicyText(note.text)}</p>{note.url&&<Source url={note.url} label="Original evidence"/>}{note.sources?.map(x=><p key={x.url}><Source url={x.url} label={x.title}/></p>)}<ul>{note.points?.map(t=><li key={t}>{displayPolicyText(t)}</li>)}</ul></section>}
        {e.citations && (
          <details>
            <summary>Additional sources · {e.topic}</summary>
            {e.citations.map((url, i) => (
              <p key={url}>
                <Source url={url} label={'Source ' + (i + 1)} />
              </p>
            ))}
          </details>
        )}
        {e.kind === 'Committee' && !e.id.startsWith('CA-45-1-CHPC-18') && (
          <Link to="/explore/timeline?market=CA&topic=ETHI">
            See hearing participants →
          </Link>
        )}
        {(e.addressee||e.requestedAction||e.issueFocus?.length) && <section className="reply"><strong>Specific policy scrutiny</strong>{e.issueFocus?.length ? <p><b>Issue focus:</b> {displayProse(e.issueFocus.join(' · '))}</p>:null}{e.addressee&&<p><b>Addressee:</b> {e.addressee}</p>}{e.requestedAction&&<p><b>Requested action / clarification:</b> {displayProse(e.requestedAction)}</p>}{e.positionRationale&&<p><b>Rationale:</b> {displayPolicyText(e.positionRationale)}</p>}</section>}
        {e.proposition && (
          <p>
            <strong>{displayProse(e.proposition)}</strong> {e.stance && '· ' + displayProse(e.stance)}
          </p>
        )}
        {isNamedStakeholder(people.get(e.actor)) && !e.stance && (
          <small>{e.kind==='Question'?'Question / scrutiny · position not stated':'Position not established'}</small>
        )}
        {groupItems.length > 1 && (
          <p>
            {debateGroup ? 'Debate contributions · collective reply where verified' : 'Shared reply text · '+groupItems.filter(x=>x.kind==='Question').length+' questions'}
          </p>
        )}
        {e.cues.length > 0 && (
          <details>
            <summary>Gaming topics · {e.cues.length}</summary>
            <p>{displayProse(e.cues.join(' · '))}</p>

          </details>
        )}
        {e.delay && <b> {displayProse(e.delay)}</b>}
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
              · {formatUSDate(x.date)} {displayProse(x.delay)}
            </small>
            <br />
            <Attribution e={x} /> · {displayPolicyText(politics[x.id]?.text || x.summary || x.title)}{' '}
            <Source url={politics[x.id]?.source || x.url} />
          </div>
        ))}
        {e.kind === 'Question' && !links.some(isGovResponse) && (
          <p>
            {e.stage === 'unanswered'
              ? 'Unanswered'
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
          {displayProse(e.topic)} · {e.sectors.join(' / ') || 'Sector unspecified'}{' '}

        </small>
      </div>
    </article>
  )
}
export default function Explorer() {
  const { view = 'markets', id: rawID = '' } = useParams(),
    loc = useLocation(), id = view==='law' ? canonicalInstrumentID(rawID) : view==='people'?canonicalActorID(rawID):rawID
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
    if (key === 'region' && !matchesRegion(f.market || '', value)) {
      p.delete('market'); p.delete('instrument'); p.delete('stage'); p.delete('role')
    }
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
    if(e.id==='AE-CR-106-2026-MS-1')return [{...e,stage:'Date unconfirmed',origin:'Original register · recheck publication and transition'}]
    if(e.instrument==='MX-EDS-2026')return [{...e,stage:e.id.endsWith('MS-1')?'Signed and published':e.id.endsWith('MS-2')?'Effective':'Compliance reporting deadline (derived)',url:'https://sidof.segob.gob.mx/notas/docFuente/5801237',origin:'Register · dates verified against DOF'}]
    if(e.id==='AE-FD-26-2025-MS-1')return [{...e,summary:'Regularization period of up to one year, subject to extension. Enforcement date unverified.'}]
    return [e]
  }).filter(
    (e) =>
      matchesMarket(e, market) &&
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
        (!market || a.market === market) && matchesRegion(a.market,f.region) &&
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
  const collapseInstruments=!law && (view==='legislation'||view==='timeline'||!!place) && !f.milestones
  const displayGroups=groupRegulatoryRows(shown,collapseInstruments)
  const uniqueVersionIds=new Set(shown.filter(x=>!x.deadline&&versionedLawDuties[x.e.id]&&expandedObligations.has(x.e.id)).map(x=>x.e.id))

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
  const historicalRegs = historical.filter((r) =>
    rows.some((e) => e.instrument === r.id),
  )
  const regs = laws.filter(
    (r) =>
      (!market || r.jurisdiction_id === market) && matchesRegion(r.jurisdiction_id,f.region) &&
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
  // A register-only instrument may have no classified legislative timeline event.
  // Keep its direct profile discoverable rather than inventing a milestone.
  const displayedInstrumentIds=new Set(displayGroups.map(g=>g.instrument).filter(Boolean))
  const otherRegisterProfiles=regs.filter(r=>!displayedInstrumentIds.has(canonicalInstrumentID(r.id)))
  const results = places.filter(([key, name]) =>
    matchesRegion(key,f.region) && (name + ' ' + key).toLowerCase().includes((f.q || '').toLowerCase()),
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
        Policy intelligence ·{' '}
        {id
          ? view === 'law'
            ? 'Instrument'
            : actor
              ? 'Stakeholder'
              : 'Market profile'
          : 'Global regulation'}
      </div>
      <h1>{title}</h1>
      {view !== 'coverage' && <p className="monitoring">Weekly archive cutoff {formatUSDate(asOf)} · Targeted reviews through {formatUSDate(reviewSnapshot.reviewedDayUtc)} · <Link to="/explore/coverage">Coverage &amp; source quality</Link></p>}
      {view==='enforcement'&&<p className="monitoring">Platform/provider actions only · Investigations and interim measures included; individual cases and broadcast television excluded.</p>}
      {view === 'coverage' ? <Coverage/> : view === 'inbox' ? (
        <Inbox />
      ) : directoryOnly ? (
        <>
          <p>
            158 baseline markets · 50 US states + DC · EU framework and
            additional jurisdictions
          </p>
          <div className="fields market-directory-filters">{select('region','Region',regionOptions.map(([k,v])=>[k,v]))}{input('q', 'Find a market by name or code')}</div>
          <div className="cards">
            {results.map(([k, n]) => (
              <Link key={k} to={path('markets', k)}>
                <small>
                  {k} · {laws.filter((l) => l.jurisdiction_id === k).length + historical.filter((h)=>h.market===k).length} instruments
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
                  ? 'Weekly monitoring market'
                  : 'Market profile'}
              </p>
              <Assessments id={id} />
            </>
          )}
          {law && <Instrument id={id} rows={base} />}
          {actor && (
            <section className="box">
              <Go view="markets" id={actor.market} /> · {roleLabel(actorCategory(actor))}
              <h3>Recorded roles</h3>
              <small>Dated roles; current tenure may differ.</small>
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
                        label={formatUSDate(r.date) || 'Source'}
                      />
                    ))}
                  </p>
                )
              })}
              <h3>Policy positions by topic</h3>
              {rows.some(e=>e.stance||politics[e.id]) ? unique(rows.filter(e=>e.stance||politics[e.id]).map(e=>e.proposition||e.topic||'Other policy issues')).map((topic,index)=>(
                <details key={topic} open={index===0}>
                  <summary>{displayProse(topic)} · {rows.filter(e=>(e.proposition||e.topic||'Other policy issues')===topic&&(e.stance||politics[e.id])).length} records</summary>
                  {rows.filter(e=>(e.proposition||e.topic||'Other policy issues')===topic&&(e.stance||politics[e.id])).sort((a,b)=>b.date.localeCompare(a.date)).map(e=>(
                    <div key={e.id} className="reply">
                      <small>{formatUSDate(e.date)} · {e.kind==='Question'?'Question / scrutiny · no assumed stance':e.kind==='Response'?'Government response':e.kind}</small>
                      {e.stance&&<p><b>{displayProse(e.stance)}</b></p>}
                      <p>{displayPolicyText(politics[e.id]?.text||e.summary||e.title)}</p>
                      <Source url={politics[e.id]?.source||e.url}/>
                    </div>
                  ))}
                </details>
              )) : <p>No recorded policy position in this selection.</p>}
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
              {!id && select('region','Region',regionOptions.map(([k,v])=>[k,v]))}
              {!id &&
                select(
                  'market',
                  'Market',
                  places.filter(([k]) => matchesRegion(k,f.region) && (!f.week || weeklyMarkets.has(k))),
                )}
              {input('q', 'Search history')}
              {input('topic', 'Topic or proposition')}
              {select('game', 'Gaming topic', gameTopics)}
              {!law &&
                select(
                  'instrument',
                  'Instrument',
                  Array.from(instruments)
                    .filter(([, r]) => (!market || r.market === market) && matchesRegion(r.market,f.region))
                    .map(([k, r]) => [k, r.name]),
                )}
              {select('stage', 'Stage', unique(base.map((e) => e.stage)).map(v=>[v,displayStage(v)||'Stage unknown']))}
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
              {view === 'consultations' && toggle('open', 'Open consultations')}
              {toggle('high', 'High priority')}
              {view === 'timeline' &&
                toggle('week', 'Weekly priority markets')}
              {view !== 'consultations' && toggle('order', 'Oldest first')}
              {!law && (view==='legislation'||view==='timeline'||!!place) && toggle('milestones', 'Individual milestones')}
              {!law && !collapseInstruments && toggle('group', 'Group by instrument')}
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
          {(place || (view === 'legislation' && !collapseInstruments)) && (
            <details open={!!place} className="box">
              <summary>
                Instruments · {regs.length + historicalRegs.length}
              </summary>
              {historicalRegs.length > 0 && (
                <>
                  {historicalRegs.map((h) => (
                    <p key={h.id}>
                      <Go view="law" id={h.id} /> · {h.lens} · {displayStage(h.status)}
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
          {view==='legislation' && collapseInstruments && otherRegisterProfiles.length>0 && <details className="box">
            <summary>Other register profiles · {otherRegisterProfiles.length}</summary>
            {otherRegisterProfiles.map(r=><p key={r.id}><Go view="law" id={r.id}/> · {displayStage(r.status.replaceAll('_',' '))}</p>)}
          </details>}
          {market && (place || (view==='people' && !actor)) && <><StakeholderRings key={'rings-'+market} market={market}/><StakeholderSpectrum key={market} market={market}/></>}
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
              <p className="stakeholderNote">Named stakeholders, grouped by role. The listed role reflects the dated record.</p>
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
              : view==='legislation' && collapseInstruments ? 'Regulation profiles' : 'History and upcoming dates'}{' '}
            · {displayGroups.length}
          </h2>
          <p>
            {view === 'consultations' &&
              'Date filters match the recorded event or its response deadline.'}{' '}
            {f.week &&
              'Past seven completed days (UTC).'}
          </p>
          {collapseInstruments && <p>One profile per instrument. Distinct legislation, enforcement and political developments remain separate; expand an instrument timeline for its amendments and effective dates.</p>}
          {displayGroups.slice(0,limit).map(g => g.instrument ? <InstrumentGroup key={g.key} group={g}/> : g.rows.map(({e,deadline})=><Entry key={e.id+String(deadline)} e={e} deadline={deadline} expandObligations={expandedObligations.has(e.id)} suppressObligations={!!law || !!f.milestones} showVersion={uniqueVersionIds.has(e.id)}/>))}
          {!shown.length && (
            <p className="box">
              No matching records.
            </p>
          )}
          {displayGroups.length > limit && (
            <button onClick={() => more(limit + 40)}>Show more records</button>
          )}
        </>
      )}
    </div>
  )
}
