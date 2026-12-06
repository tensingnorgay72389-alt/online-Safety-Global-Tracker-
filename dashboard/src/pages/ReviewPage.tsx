import { useMemo, useState } from 'react'
import { useReview } from '../context/ReviewContext'
import {
  buildDisagreementReport,
  exportDecisionLog,
  type ReportItem,
} from '../data/decisionLog.ts'
import {
  actionLabel,
  formatCalendarDate,
  formatConfidence,
  listReviewItems,
  plainText,
  queueMarketLabel,
  REASON_OPTIONS,
  reasonLabel,
  reviewArticleIso,
  type ListedReviewItem,
  type ReasonCode,
  type ReviewBucket,
  type ReviewDecisionName,
} from '../data/reviewQueue.ts'
import { jurisdictionNames, reviewQueue } from '../data/reviewQueueData.ts'

type DecisionFilter = 'all' | 'undecided' | 'accepted' | 'rejected'

interface DecisionReason {
  reason_code: ReasonCode | null
  reason_text: string | null
}

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

function actorLine(item: ListedReviewItem['item']): string {
  const parts = [plainText(item.actor_name || ''), plainText(item.office || ''), plainText(item.source || '')]
  const unique = parts.filter((part, index) => part && parts.indexOf(part) === index)
  return unique.join(', ') || 'Actor not recorded'
}

function downloadJson(filename: string, json: string) {
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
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
  const report = useMemo(
    () => buildDisagreementReport(reviewQueue, decisions, new Date().toISOString()),
    [decisions],
  )

  const query = search.trim().toLowerCase()
  const visible = useMemo(() => {
    const rows = items.filter((row) => {
      if (row.bucket !== bucket) return false
      if (urgentOnly && row.item.urgent !== true) return false
      const decision = decisions[row.id]?.decision
      if (decisionFilter === 'undecided' && decision) return false
      if (decisionFilter === 'accepted' && decision !== 'accept') return false
      if (decisionFilter === 'rejected' && decision !== 'reject') return false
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
    const json = exportDecisionLog(reviewQueue, decisions, new Date().toISOString())
    downloadJson('review-decision-log.json', json)
    try {
      await navigator.clipboard.writeText(json)
      setCopied(true)
      setNotice('Decision log copied and downloaded')
    } catch {
      setCopied(false)
      setNotice('Decision log downloaded')
    }
  }

  const downloadReport = () => {
    const fresh = buildDisagreementReport(reviewQueue, decisions, new Date().toISOString())
    downloadJson('disagreement-report.json', JSON.stringify(fresh, null, 2))
    setCopied(false)
    setNotice('Disagreement report downloaded')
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
            Accept or reject an item here. A reason is optional. The choice stays in this browser after a refresh. Download the decision log if you want a private copy. This page does not upload it and it does not write to the repository. An accepted item can show under Approved on the Signals page in this browser. It does not change a market score and it is not added to the instrument list.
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
            data-testid="download-decision-log"
            onClick={() => { void copyOrDownload() }}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? 'Copied' : 'Download decision log'}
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

      <section data-testid="disagreement-report" className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl space-y-2">
            <h3 className="text-lg font-bold text-slate-900">Weekly disagreement report</h3>
            <p className="text-sm text-slate-600">{report.agreement_definition}</p>
            <p className="text-sm text-slate-600">
              The report uses the queue on this page and the decisions in this browser. It stays here until you download it. Downloading does not publish it.
            </p>
          </div>
          <button
            type="button"
            data-testid="download-disagreement-report"
            onClick={downloadReport}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Download disagreement report
          </button>
        </div>
        <div data-testid="disagreement-summary" className="space-y-1">
          {report.summary.map((line) => (
            <p key={line} className="text-sm text-slate-800">{line}</p>
          ))}
        </div>
        {report.rejected_high_confidence_or_urgent.length > 0 && (
          <ReportList
            title="Rejected high confidence or urgent"
            items={report.rejected_high_confidence_or_urgent}
          />
        )}
        {report.accepted_review_items.length > 0 && (
          <ReportList
            title="Accepted from the closer look list"
            items={report.accepted_review_items}
          />
        )}
      </section>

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
          {([
            ['all', 'All'],
            ['undecided', 'Undecided'],
            ['accepted', 'Accepted'],
            ['rejected', 'Rejected'],
          ] as const).map(([filter, label]) => (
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
              {label}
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
              reasonCode={decisions[row.id]?.reason_code ?? null}
              reasonText={decisions[row.id]?.reason_text ?? null}
              open={openId === row.id}
              onToggle={() => setOpenId((current) => current === row.id ? null : row.id)}
              onDecide={(choice, reason) => {
                setDecision(row.id, choice, reason)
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

function ReportList({ title, items }: { title: string, items: ReportItem[] }) {
  return (
    <div className="space-y-1">
      <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
      <ul className="list-disc pl-5 space-y-1">
        {items.map((item) => (
          <li key={item.item_id} className="text-sm text-slate-800">
            {item.title || 'Title not recorded'}
          </li>
        ))}
      </ul>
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

function draftReason(code: ReasonCode | '', text: string): DecisionReason {
  return {
    reason_code: code || null,
    reason_text: code === 'other' ? text : null,
  }
}

function ReviewCard({
  row,
  market,
  decision,
  reasonCode,
  reasonText,
  open,
  onToggle,
  onDecide,
  onReset,
}: {
  row: ListedReviewItem
  market: string
  decision: ReviewDecisionName | undefined
  reasonCode: ReasonCode | null
  reasonText: string | null
  open: boolean
  onToggle: () => void
  onDecide: (decision: ReviewDecisionName, reason: DecisionReason) => void
  onReset: () => void
}) {
  const item = row.item
  const title = plainText(item.title || 'Title not recorded')
  const summary = plainText(item.summary || '')
  const dateLabel = formatCalendarDate(reviewArticleIso(item.published_at))
  const panelId = `review-panel-${row.id.replace(/[^a-z0-9]+/gi, '-')}`
  const reasonFieldId = `review-reason-${row.id.replace(/[^a-z0-9]+/gi, '-')}`
  const storedCode = reasonCode ?? ''
  const storedText = reasonText ?? ''
  const storedKey = `${decision ?? ''}|${storedCode}|${storedText}`
  const [draftCode, setDraftCode] = useState<ReasonCode | ''>(storedCode)
  const [draftText, setDraftText] = useState(storedText)
  const [seenKey, setSeenKey] = useState(storedKey)
  if (seenKey !== storedKey) {
    setSeenKey(storedKey)
    setDraftCode(storedCode)
    setDraftText(storedText)
  }

  const savedReason = reasonCode
    ? `Reason: ${reasonLabel(reasonCode)}${reasonCode === 'other' && reasonText ? `. ${reasonText}` : ''}`
    : ''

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
            {decision === 'accept' && (
              <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wide">
                Accepted
              </span>
            )}
            {decision === 'reject' && (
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
            aria-pressed={decision === 'accept'}
            onClick={() => onDecide('accept', draftReason(draftCode, draftText))}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
              decision === 'accept'
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Accept
          </button>
          <button
            type="button"
            data-testid="reject-item"
            aria-pressed={decision === 'reject'}
            onClick={() => onDecide('reject', draftReason(draftCode, draftText))}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
              decision === 'reject'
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
        <div className="space-y-2 max-w-md">
          <label className="block text-sm font-medium text-slate-700" htmlFor={reasonFieldId}>
            Reason (optional)
          </label>
          <select
            id={reasonFieldId}
            data-testid="decision-reason"
            value={draftCode}
            onChange={(event) => {
              const code = event.target.value as ReasonCode | ''
              const text = code === 'other' ? draftText : ''
              setDraftCode(code)
              if (code !== 'other') setDraftText('')
              if (decision) onDecide(decision, draftReason(code, text))
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">No reason</option>
            {REASON_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>{option.label}</option>
            ))}
          </select>
          {draftCode === 'other' && (
            <input
              type="text"
              data-testid="decision-reason-text"
              value={draftText}
              maxLength={500}
              aria-label="Other reason"
              placeholder="Add a short note"
              onChange={(event) => setDraftText(event.target.value)}
              onBlur={() => {
                if (decision) onDecide(decision, draftReason('other', draftText))
              }}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
          {savedReason && <p className="text-sm text-slate-600">{savedReason}</p>}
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
