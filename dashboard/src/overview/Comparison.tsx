import { bands, type Band } from './assessments'
import { label, mapColor, origin, starting } from './baseline'

export function Comparison({ id, reviewed, unresolved = false }: { id: string; reviewed: Band; unresolved?: boolean }) {
  const initial = starting(id)
  return (
    <div className="comparison">
      <small>Current map · Online safety</small>
      <div>
        <i style={{ background: mapColor(initial, true) }} />
        {label(initial, true)}
      </div>

      <small>Source-reviewed assessment</small>
      <div>
        <i style={{ background: bands[reviewed][1] }} />
        {unresolved ? 'Uncertain: regulatory status not established' : label(reviewed, false)}
      </div>
      <details><summary>Coverage and source quality</summary><small>{origin(id)}</small></details>
    </div>
  )
}
