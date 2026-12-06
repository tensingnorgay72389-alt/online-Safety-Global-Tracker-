/* eslint-disable react-refresh/only-export-components -- The provider and hook stay together, as in DataContext. */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  normaliseDecisions,
  withDecision,
  withoutDecision,
  type ReasonCode,
  type ReviewDecisionMap,
  type ReviewDecisionName,
} from '../data/reviewQueue.ts'

const STORAGE_KEY = 'gts-dashboard-review-decisions-v1'

interface DecisionReason {
  reason_code: ReasonCode | null
  reason_text: string | null
}

interface ReviewContextValue {
  decisions: ReviewDecisionMap
  decisionCount: number
  setDecision: (id: string, decision: ReviewDecisionName, reason?: DecisionReason) => void
  resetDecision: (id: string) => void
  resetAll: () => void
}

const ReviewContext = createContext<ReviewContextValue | undefined>(undefined)

function readDecisions(): ReviewDecisionMap {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return {}
    return normaliseDecisions(JSON.parse(stored))
  } catch {
    return {}
  }
}

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<ReviewDecisionMap>(() => readDecisions())

  const write = useCallback((next: ReviewDecisionMap) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore quota and private-mode failures. The in-memory decision still applies.
    }
    return next
  }, [])

  const setDecision = useCallback((id: string, decision: ReviewDecisionName, reason?: DecisionReason) => {
    setDecisions((current) => write(withDecision(current, id, decision, new Date().toISOString(), reason)))
  }, [write])

  const resetDecision = useCallback((id: string) => {
    setDecisions((current) => write(withoutDecision(current, id)))
  }, [write])

  const resetAll = useCallback(() => {
    setDecisions(() => write({}))
  }, [write])

  const value = useMemo<ReviewContextValue>(() => ({
    decisions,
    decisionCount: Object.keys(decisions).length,
    setDecision,
    resetDecision,
    resetAll,
  }), [decisions, resetAll, resetDecision, setDecision])

  return (
    <ReviewContext.Provider value={value}>
      {children}
    </ReviewContext.Provider>
  )
}

export function useReview() {
  const ctx = useContext(ReviewContext)
  if (!ctx) throw new Error('useReview must be used within ReviewProvider')
  return ctx
}
