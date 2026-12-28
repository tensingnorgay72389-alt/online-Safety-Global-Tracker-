import { bands, type Band } from './assessments'
import { comparison, label, origin, provenance, starting } from './baseline'

export function Comparison({ id, reviewed }: { id: string; reviewed: Band }) {
  const initial = starting(id)
  return (
    <div className="comparison">
      <small>{provenance} · Online safety</small>
      <div>
        <i style={{ background: bands[initial][1] }} />
        {label(initial, true)}
      </div>
      {initial !== 'none' && <small>{origin(id)}</small>}
      <small>Reviewed evidence · 26 Dec 2026</small>
      <div>
        <i style={{ background: bands[reviewed][1] }} />
        {label(reviewed, false)}
      </div>
      <p>{comparison(id, reviewed)}</p>
    </div>
  )
}
