import {canonicalInstrumentID, instruments, type Item} from './model.ts'

export type TimelineRow = {e: Item; deadline: boolean; date: string}
export type PresentationGroup = {key: string; instrument: string; rows: TimelineRow[]}
const regulationMilestones = new Set(['Legislation','Milestone','Implementation','Deadline'])
/** Group only explicit canonical instrument references. Titles, keywords and
 * similar policy topics are never enough to collapse independent proposals.
 * Preserve every dated event and source inside its own instrument chronology. */
export function groupRegulatoryRows(rows: TimelineRow[], grouped = true): PresentationGroup[] {
  const result: PresentationGroup[] = []
  const registry = new Map<string,PresentationGroup>()
  for (const row of rows) {
    const id=canonicalInstrumentID(row.e.instrument)
    const eligible=grouped && !!id && instruments.has(id) && (row.deadline || regulationMilestones.has(row.e.kind))
    const key=eligible ? 'instrument:'+id : 'event:'+row.e.id+':'+row.deadline
    let group=registry.get(key)
    if (!group) {
      group={key,instrument:eligible?id:'',rows:[]}
      registry.set(key,group)
      result.push(group)
    }
    if (!group.rows.some(x=>x.e.id===row.e.id && x.deadline===row.deadline)) group.rows.push(row)
  }
  return result
}
