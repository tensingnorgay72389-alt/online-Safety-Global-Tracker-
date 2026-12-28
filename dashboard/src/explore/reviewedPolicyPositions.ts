// Source-reviewed, issue-specific mappings. Original timeline records stay intact.
// An entry may support several distinct propositions; no positions are inferred
// from an actor's role, party, question, attendance, or general sponsorship.
import type {Item} from './model.ts'
import data from './reviewedPolicyPositions.json' with {type:'json'}
export type ReviewedPosition = {
  instrument: string
  proposition: string
  stance: string
  rationale: string
  url?: string
  stanceEvidence?: Item['stanceEvidence']
}
export const reviewedPolicyPositions=data.positions as Record<string,ReviewedPosition[]>
export const excludedSpectrumEvents=data.excluded as Record<string,string>
