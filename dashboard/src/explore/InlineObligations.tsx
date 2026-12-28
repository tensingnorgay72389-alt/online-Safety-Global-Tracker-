import AuditedSource from './SourceLink'
import type { Item } from './model'
import { inlineObligations } from './obligationModel'
import { displayObligationLabel, displayVersionNote, displayTierNote, displayPolicyText, displayProse } from './presentation'
import './inlineObligations.css'

export default function InlineObligations({ event, expanded = false }: { event: Item; expanded?: boolean }) {
  const review = inlineObligations(event)
  if (!review) return null
  const teaser = review.points.slice(0,2)
  const rest = review.points.slice(2)
  const point = (p: (typeof review.points)[number], i: number) => (
    <li key={i}>
      {p.sector && <strong>{p.sector}{p.provision && ' · ' + displayProse(p.provision)}: </strong>}
      {displayPolicyText(p.text)}
    </li>
  )
  const mainSource = review.sources[0]
  return <section className="inline-obligations" aria-label="Key obligations and provisions">
    <div className="inline-obligations-heading">{displayObligationLabel(review.label, review.points.length > 0)}{review.points.length > 0 && <span> · {review.points.length} key points</span>}</div>
    {review.status && <p className="inline-obligations-status">{displayProse(review.status)}</p>}
    {displayVersionNote(review.versionNote) && <p className="inline-obligations-version">{displayVersionNote(review.versionNote)}</p>}
    {review.scope && <p><b>Scope:</b> {displayProse(review.scope)}</p>}
    {review.tierNote && <p><b>Risk tiers / differentiated applicability:</b> {displayTierNote(review.tierNote)}</p>}
    {teaser.length > 0 && <ol>{teaser.map(point)}</ol>}
    {rest.length > 0 && <details open={expanded}>
      <summary>{rest.length} more point{rest.length !== 1 ? 's' : ''}</summary>
      <ol start={3}>{rest.map(point)}</ol>
    </details>}
    {mainSource && <div className="inline-obligations-sources">
      <AuditedSource url={mainSource.url} label={mainSource.title === 'Reviewed instrument' ? 'Official instrument' : mainSource.title}/>
      {review.sources.length > 1 && <details><summary>Additional sources ({review.sources.length - 1})</summary>
        <ul>{review.sources.slice(1).map((s,i)=><li key={i}><AuditedSource url={s.url} label={s.title}/></li>)}</ul>
      </details>}
    </div>}
  </section>
}
