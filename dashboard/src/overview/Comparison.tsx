import { bands, type Band } from './assessments'
import { label, starting } from './baseline'

export function Comparison({ id, reviewed, unresolved = false }: { id: string; reviewed: Band; unresolved?: boolean }) {
  const initial = starting(id)
  return (
    <div className="comparison">
      <small>2026 baseline · Online safety</small>
      <div>
        <i style={{ background: bands[initial][1] }} />
        {label(initial, true)}
      </div>
      <small>Current assessment</small>
      <div>
        <i style={{ background: bands[reviewed][1] }} />
        {unresolved ? 'Uncertain: regulatory status not established' : label(reviewed, false)}
      </div>

    </div>
  )
}
