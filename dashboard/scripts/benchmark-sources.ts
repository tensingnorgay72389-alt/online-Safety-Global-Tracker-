// Export only curated public instrument identifiers and primary source URLs.
import {detailedLaws} from '../src/explore/reviewedSummaries.ts'
console.log(JSON.stringify(Object.entries(detailedLaws).map(([id,law])=>({
 id, urls:[law.source,...(law.supplemental??[]).map(s=>s.url)]
}))))
