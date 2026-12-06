import { useMemo, useState } from 'react'
import { useReview } from '../context/ReviewContext'
import {
  actionLabel,
  exportApprovals,
  formatCalendarDate,
  formatConfidence,
  listReviewItems,
  plainText,
  queueMarketLabel,
  reviewArticleIso,
  type ListedReviewItem,
  type ReviewBucket,
  type ReviewDecisionName,
} from '../data/reviewQueue.ts'
import { jurisdictionNames, reviewQueue } from '../data/reviewQueueData.ts'

type DecisionFilter = 'all' | 'undecided' | 'approved' | 'rejected'

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

function actorLine(item: ListedReviewItem['item']): string {
  const parts = [plainText(item.actor_name || ''), plainText(item.office || ''), plainText(item.source || '')]
  const unique = parts.filter((part, index) => part && parts.indexOf(part) === index)
  return unique.join(', ') || 'Actor not recorded'
}

export default function ReviewPage() {
  const { decisions, setDecision, resetDecision, resetAll } = useReview()
  const items = useMemo(() => listReviewItems(reviewQueue), [])
  const [bucket, setBucket] = useState<ReviewBucket>('signals')
  const [decisionFilter, setDecisionFilter] = useState<DecisionFilter>('all')
  const [urgentOnly, setUrgentOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)

  const names = jurisdictionNames

  const query = search.trim().toLowerCase()
  const visible = useMemo(() => {
    const rows = items.filter((row) => {
      if (row.bucket !== bucket) return false
      if (urgentOnly && row.item.urgent !== true) return false
      const decision = decisions[row.id]?.decision
      if (decisionFilter === 'undecided' && decision) return false
      if (decisionFilter === 'approved' && decision !== 'approved') return false
      if (decisionFilter === 'rejected' && decision !== 'rejected') return false
      if (!query) return true
      const market = queueMarketLabel(row.item, names)
      const haystack = [
        row.item.title,
        row.item.summary,
        row.item.reasoning,
        row.item.source,
        row.item.actor_name,
        row.item.office,
        row.item.url,
        row.item.action_type,
        row.item.market_id,
        row.item.jurisdiction,
        market,
      ].join(' ').toLowerCase()
      return haystack.includes(query)
    })
    return rows.sort((left, right) => (
      Number(right.item.urgent === true) - Number(left.item.urgent === true)
      || (right.item.confidence ?? -1) - (left.item.confidence ?? -1)
      || plainText(left.item.title).localeCompare(plainText(right.item.title), 'en-GB')
    ))
  }, [bucket, decisionFilter, decisions, items, names, query, urgentOnly])

  const bucketCount = items.filter((row) => row.bucket === bucket).length
  const undecided = items.filter((row) => !decisions[row.id]).length

  const copyOrDownload = async () => {
    const json = exportApprovals(reviewQueue, decisions, new Date().toISOString())
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'review-approvals.json'
    link.click()
    URL.revokeObjectURL(url)
    try {
      await navigator.clipboard.writeText(json)
      setCopied(true)
      setNotice('Approvals JSON copied and downloaded')
    } catch {
      setCopied(false)
      setNotice('Approvals JSON downloaded')
    }
  }

  return (
    <div className="space-y-6" data-testid="review-page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Review</h2>
          <p className="text-sm text-slate-600">
            The weekly queue lists items held back for a person to read. Queued signals are the higher-confidence items. The other list needs a closer look.
          </p>
          <p className="text-sm text-slate-600">
            Approve or reject an item here. The choice stays in this browser after a refresh. Download the approvals JSON if you want a copy to keep. This page does not write to the repository. An approval can show on the Signals page in this browser. It does not change a market score and it is not added to the instrument list.
          </p>
          <p className="text-sm text-slate-600">{reviewQueue.note}</p>
          <p className="text-sm font-medium text-slate-800">
            {countLabel(reviewQueue.signals.length, 'queued signal', 'queued signals')}. {countLabel(reviewQueue.review.length, 'item needs', 'items need')} a closer look. {countLabel(reviewQueue.urgent_count, 'item is', 'items are')} marked urgent. {countLabel(reviewQueue.discarded_count, 'item was', 'items were')} set aside before this queue.
          </p>
          <p className="text-sm text-slate-600">
            {countLabel(undecided, 'item has', 'items have')} no decision in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="download-approvals"
            onClick={() => { void copyOrDownload() }}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? 'Copied' : 'Download approvals JSON'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (Object.keys(decisions).length === 0) return
              if (window.confirm('Reset every review decision in this browser?')) {
                resetAll()
                setNotice('All review decisions reset')
                setCopied(false)
              }
            }}
            className="px-3 py-2 rounded-lg border border-red-200 bg-white text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Reset all decisions
          </button>
        </div>
      </div>
      {notice && <p className="text-sm text-slate-600">{notice}</p>}

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Review lists">
            <BucketButton
              active={bucket === 'signals'}
              label={`Queued signals (${reviewQueue.signals.length})`}
              onClick={() => setBucket('signals')}
            />
            <BucketButton
              active={bucket === 'review'}
              label={`Needs a closer look (${reviewQueue.review.length})`}
              onClick={() => setBucket('review')}
            />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'undecided', 'approved', 'rejected'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setDecisionFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
                decisionFilter === filter
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filter === 'all' ? 'All' : filter === 'undecided' ? 'Undecided' : filter === 'approved' ? 'Approved' : 'Rejected'}
            </button>
          ))}
          <label className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={urgentOnly}
              onChange={(event) => setUrgentOnly(event.target.checked)}
            />
            Urgent only
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700" htmlFor="review-search">
          Find an item
        </label>
        <input
          id="review-search"
          data-testid="review-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search titles, markets and sources"
          className="w-full max-w-xl px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-slate-500">
          Showing {visible.length} of {bucketCount}.
        </p>
      </div>

      {reviewQueue.signals.length + reviewQueue.review.length === 0 ? (
        <p className="text-sm text-slate-500">The review queue has no items yet.</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-slate-500">No item matches this search.</p>
      ) : (
        <div className="space-y-3">
          {visible.map((row) => (
            <ReviewCard
              key={row.id}
              row={row}
              market={queueMarketLabel(row.item, names)}
              decision={decisions[row.id]?.decision}
              open={openId === row.id}
              onToggle={() => setOpenId((current) => current === row.id ? null : row.id)}
              onDecide={(decision) => {
                setDecision(row.id, decision)
                setCopied(false)
                setNotice('')
              }}
              onReset={() => {
                resetDecision(row.id)
                setCopied(false)
                setNotice(`Reset ${plainText(row.item.title || 'this item')}`)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function BucketButton({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`px-3 py-2 rounded-lg text-sm font-medium border ${
        active
          ? 'bg-blue-50 border-blue-200 text-blue-700'
          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
      }`}
    >
      {label}
    </button>
  )
}

function ReviewCard({
  row,
  market,
  decision,
  open,
  onToggle,
  onDecide,
  onReset,
}: {
  row: ListedReviewItem
  market: string
  decision: ReviewDecisionName | undefined
  open: boolean
  onToggle: () => void
  onDecide: (decision: ReviewDecisionName) => void
  onReset: () => void
}) {
  const item = row.item
  const title = plainText(item.title || 'Title not recorded')
  const summary = plainText(item.summary || '')
  const dateLabel = formatCalendarDate(reviewArticleIso(item.published_at))
  const panelId = `review-panel-${row.id.replace(/[^a-z0-9]+/gi, '-')}`
  return (
    <article data-testid="review-item" className="bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="px-4 py-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600">
              {market}. {dateLabel}. Confidence {formatConfidence(item.confidence)}. {actionLabel(item.action_type)}.
            </p>
            <p className="text-sm text-slate-500">{actorLine(item)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {item.urgent === true && (
              <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-semibold uppercase tracking-wide">
                Urgent
              </span>
            )}
            {decision === 'approved' && (
              <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wide">
                Approved
              </span>
            )}
            {decision === 'rejected' && (
              <span className="px-2 py-1 rounded-md bg-red-50 text-red-700 text-xs font-semibold uppercase tracking-wide">
                Rejected
              </span>
            )}
          </div>
        </div>
        {summary && <p className="text-sm text-slate-700 leading-relaxed">{summary}</p>}
        {item.needs_match === true && (
          <p className="text-sm text-slate-700">
            This item needs a regulation match. It is not applied to an instrument.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="approve-item"
            aria-pressed={decision === 'approved'}
            onClick={() => onDecide('approved')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
              decision === 'approved'
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Approve
          </button>
          <button
            type="button"
            data-testid="reject-item"
            aria-pressed={decision === 'rejected'}
            onClick={() => onDecide('rejected')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
              decision === 'rejected'
                ? 'bg-red-600 border-red-600 text-white'
                : 'bg-white border-red-200 text-red-700 hover:bg-red-50'
            }`}
          >
            Reject
          </button>
          <button
            type="button"
            data-testid="reset-item"
            onClick={onReset}
            disabled={!decision}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-700 disabled:opacity-40"
          >
            Reset
          </button>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-blue-700 hover:text-blue-900"
          >
            {open ? 'Hide the recorded reason' : 'Show the recorded reason'}
          </button>
        </div>
        {open && (
          <div id={panelId} className="space-y-2 bg-slate-50 rounded-lg px-3 py-3">
            <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {plainText(item.reasoning || 'No reason recorded')}
            </p>
            {item.url?.trim() && (
              <a href={item.url} target="_blank" rel="noreferrer" className="block text-sm text-blue-700 hover:text-blue-900 [overflow-wrap:break-word]">
                Source article
              </a>
            )}
          </div>
        )}
        {!open && item.url?.trim() && (
          <a href={item.url} target="_blank" rel="noreferrer" className="block text-sm text-blue-700 hover:text-blue-900 [overflow-wrap:break-word]">
            Source article
          </a>
        )}
      </div>
    </article>
  )
}
