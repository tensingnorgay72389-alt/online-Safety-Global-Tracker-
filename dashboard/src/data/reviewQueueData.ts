import reviewQueueFile from '../../data/review_queue.json'
import jurisdictionsFile from '../../data/jurisdictions.json'
import type { JurisdictionName, ReviewQueueFile } from './reviewQueue.ts'

export const reviewQueue = reviewQueueFile as ReviewQueueFile

export const jurisdictionNames: JurisdictionName[] = (
  jurisdictionsFile.jurisdictions as { id: string, name: string }[]
).map((row) => ({ id: row.id, name: row.name }))
