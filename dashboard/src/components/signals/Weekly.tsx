import { useState } from 'react'
import { displayStage, displayPolicyText, formatUSDate } from '../../explore/presentation'
import { Link } from 'react-router-dom'
import feed from '../../../data/weekly.json'
import roster from '../../../data/stakeholders.json'
import jurisdictions from '../../../data/jurisdictions.json'

function needsCheck(source: typeof feed.coverage[number]) {
  return source.status !== 'Collected' && source.status !== 'Dated index'
}

const names = new Map(jurisdictions.jurisdictions.map(j => [j.id.toLowerCase(), j.name]))
const marketName = (id: string) => id === 'us' ? 'United States (all)' : names.get(id) || id.toUpperCase()
const markets = [...new Set(feed.coverage.map(row => row.market))].sort((a,b) => marketName(a).localeCompare(marketName(b)))
const roles = ['Minister', 'Government official', 'Legislator', 'Regulator', 'Head of government', 'Institution', 'Witness', 'Unknown']
const kinds = ['Statement', 'Debate', 'Question', 'Consultation', 'Enforcement', 'Legislation', 'Guidance', 'Deadline', 'Research', 'Appointment', 'Emerging policy']
const tabs = ['Signals', 'Deadlines', 'Stakeholders', 'Coverage']
const people = [...roster, ...feed.events.filter(e => e.actor).map(e => ({
  name: e.actor, office: e.office, institution: e.institution, market: e.market,
  observed: e.published || e.observed, url: e.url, basis: 'Recorded statement',
}))].sort((a,b) => a.name.localeCompare(b.name))
const control = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm'
const link = 'text-blue-700 hover:underline'

export default function Weekly() {
  const [tab, setTab] = useState('Signals')
  const [market, setMarket] = useState('')
  const [role, setRole] = useState('')
  const [kind, setKind] = useState('')
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(40)
  const [gaps, setGaps] = useState(false)
  const today = new Date().toISOString().slice(0,10)
  const matches = (r: {market:string}) => (!market || (market === 'federal' && r.market === 'us') || r.market === market || (market === 'us' && r.market.startsWith('us-'))) &&
    JSON.stringify(r).toLocaleLowerCase().includes(search.toLocaleLowerCase().trim())
  const events = feed.events.filter(e => matches(e) && (!role || role === e.role) &&
    (!kind || kind === e.event) && (tab !== 'Deadlines' || e.deadline >= today))
  if (tab === 'Deadlines') events.sort((a,b) => a.deadline.localeCompare(b.deadline))
  const sources = feed.coverage.filter(s => matches(s) && (!gaps || needsCheck(s)))
  const offices = people.filter(matches)
  const count = tab === 'Coverage' ? sources.length : tab === 'Stakeholders' ? offices.length : events.length
  return <section className="space-y-4">
    <header className="rounded-xl bg-slate-900 p-6 text-white">
      <h2 className="text-2xl font-semibold">AI and online safety</h2>
      <p className="mt-2 text-sm text-slate-200">Weekly monitoring · {formatUSDate(feed.as_of)}</p>
      <Link className="mt-1 text-sm text-slate-200 underline" to="/explore/coverage">Coverage &amp; source quality →</Link>
    </header>
    <div className="flex flex-wrap gap-2">{tabs.map(label =>
      <button key={label} aria-pressed={tab === label} onClick={() => { setTab(label); setRole(''); setKind(''); setLimit(40) }}
        className={control + (tab === label ? ' font-bold text-blue-800 ring-2 ring-blue-600' : '')}>{label}</button>)}</div>
    <div className="flex flex-wrap gap-2">
      <input className={control + ' grow'} placeholder="Search topic, institution or speaker" aria-label="Search evidence" value={search} onChange={e => setSearch(e.target.value)} />
      <select className={control} aria-label="Market" value={market} onChange={e => setMarket(e.target.value)}>
        <option value="">All markets</option><option value="federal">United States (federal)</option>{markets.map(m => <option value={m} key={m}>{marketName(m)}</option>)}
      </select>
      {['Signals','Deadlines'].includes(tab) && <>
        <select className={control} aria-label="Speaker role" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All speakers</option>{roles.map(r => <option key={r}>{r}</option>)}
        </select>
        <select className={control} aria-label="Event type" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="">All events</option>{kinds.map(k => <option key={k}>{k}</option>)}
        </select>
      </>}
      {tab === 'Coverage' && <label className={control}><input type="checkbox" checked={gaps} onChange={e => setGaps(e.target.checked)} /> Needs checks</label>}
    </div>
    <p className="text-sm text-slate-600">{count} results {tab === 'Stakeholders' && '· Each row records a role at the time of the source. Names may have multiple observations.'}</p>
    {tab === 'Coverage' ? sources.slice(0,limit).map(s =>
      <div key={s.market+s.url} className="flex flex-wrap justify-between gap-2 border-b border-slate-200 py-2 text-sm">
        <a className={link} href={s.url}>{marketName(s.market)} · {s.institution} · {s.kind}</a>
        <span>{s.status || 'Awaiting first check'} · {s.documents == null ? s.records + ' index entries' : s.documents + ' documents'} · {formatUSDate(s.checked) || 'Unknown'}</span>
        {s.example?.startsWith('https://') && <a className={link} href={s.example}>{s.latest || 'Example link'} ↗</a>}
      </div>) : tab === 'Stakeholders' ? offices.slice(0,limit).map((p,i) =>
      <div key={i} className="rounded-lg border border-slate-200 bg-white p-4">
        <button className={link + ' font-semibold'} onClick={() => {setSearch(p.name); setTab('Signals')}}>{p.name}</button>
        <p>{marketName(p.market)} · {p.office} {p.institution}</p>
        <a className={link + ' text-sm'} href={p.url}>Source · {formatUSDate(p.observed)}</a>
      </div>) : events.slice(0,limit).map(e =>
      <article key={e.id} className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-600">
          <span>{e.market === 'us' ? 'United States (federal)' : marketName(e.market)} · {e.venue} · {e.event} · {formatUSDate(e.published) || 'Date unknown'}</span>
          {e.urgent && <strong className="text-red-700">Urgent</strong>}
          {e.deadline && <strong className="text-amber-800">Due {formatUSDate(e.deadline)}</strong>}
        </div>
        <h3 className="mt-2 text-lg font-semibold">{e.topic} {e.stage && '· ' + displayStage(e.stage)}</h3>
        <p className="mt-1 text-sm text-blue-800">{e.role} · {e.actor || e.institution} {e.office && '· ' + e.office}</p>
        <p className="my-2">{displayPolicyText(e.summary)}</p>
        {e.disposition === 'uncertain' && <strong>Status unconfirmed</strong>}
        <blockquote className="mb-2 border-l-2 border-blue-300 pl-3 text-sm text-slate-600">{e.quote}</blockquote>
        <a className={link + ' text-sm'} href={e.url}>{e.title} ↗</a>
      </article>)}
    {count > limit && <button className={control} onClick={() => setLimit(limit+40)}>Show more</button>}
  </section>
}
