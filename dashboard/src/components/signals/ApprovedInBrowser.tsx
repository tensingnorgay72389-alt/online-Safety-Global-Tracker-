import { useMemo, useState } from 'react'
import { useReview } from '../../context/ReviewContext'
import { displayText, formatReportDate } from '../../data/signals'
import { approvedSignals, formatConfidence, type ApprovedSignalRecord } from '../../data/reviewQueue.ts'
import { jurisdictionNames, reviewQueue } from '../../data/reviewQueueData.ts'

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

function officeLine(signal: ApprovedSignalRecord): string {
  const parts = [signal.person_name, signal.office, signal.organisation]
    .map((part) => displayText(part.trim()))
    .filter((part, index, all) => part && all.indexOf(part) === index)
  return parts.join(', ') || 'Actor not recorded'
}

export default function ApprovedInBrowser() {
  const { decisions } = useReview()
  const approved = useMemo(
    () => approvedSignals(reviewQueue, decisions, jurisdictionNames),
    [decisions],
  )
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set())
  if (approved.length === 0) return null

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section data-testid="approved-in-browser" className="bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="px-4 py-4 border-b border-slate-100 space-y-2">
        <h3 className="text-lg font-bold text-slate-900">Approved in this browser</h3>
        <p className="text-sm text-slate-600">
          {countLabel(approved.length, 'item was', 'items were')} approved on the Review page in this browser.
          They are listed here so you can read them with the other signals.
          They do not change a market score and they are not added to the instrument list.
        </p>
      </div>
      <div className="divide-y divide-slate-100">
        {approved.map((signal) => (
          <ApprovedEntry
            key={signal.id}
            signal={signal}
            open={openIds.has(signal.id)}
            onToggle={() => toggle(signal.id)}
          />
        ))}
      </div>
    </section>
  )
}

function ApprovedEntry({
  signal,
  open,
  onToggle,
}: {
  signal: ApprovedSignalRecord
  open: boolean
  onToggle: () => void
}) {
  const panelId = `approved-panel-${signal.id.replace(/[^a-z0-9]+/gi, '-')}`
  const dateLabel = signal.article_date ? formatReportDate(signal.article_date) : 'Date not recorded'
  return (
    <div data-testid="approved-signal">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full text-left px-4 py-3 hover:bg-slate-50"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">{displayText(signal.article_title || 'Title not recorded')}</span>
            <span className="block text-sm text-slate-600">
              {displayText(signal.market_name)}. {dateLabel}. Confidence {formatConfidence(signal.confidence)}.
            </span>
            <span className="block text-sm text-slate-500">{officeLine(signal)}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {signal.urgent && (
              <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-semibold uppercase tracking-wide">
                Urgent
              </span>
            )}
            <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              {open ? 'Hide' : 'Show'}
            </span>
          </span>
        </span>
      </button>
      {open && (
        <div id={panelId} className="px-4 pb-4 space-y-2 bg-slate-50">
          <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">{displayText(signal.evidence_extract)}</p>
          {signal.needs_match && (
            <p className="text-sm text-slate-700">This item still needs a regulation match. It is not on the instrument list.</p>
          )}
          <p className="text-xs text-slate-500">{displayText(signal.weight_rule)}</p>
          {signal.article_url.trim() && (
            <a href={signal.article_url} target="_blank" rel="noreferrer" className="block text-sm text-blue-700 hover:text-blue-900 [overflow-wrap:break-word]">
              {displayText(signal.article_title.trim() || 'Source article')}
            </a>
          )}
        </div>
      )}
    </div>
  )
}
