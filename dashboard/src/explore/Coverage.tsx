import {useState} from 'react'
import {Link} from 'react-router-dom'
import snapshot from './coverageSnapshot.json'
import benchmark from './benchmarkSnapshot.json'
import probe from './probeSnapshot.json'
export default function Coverage(){
 const [query,setQuery]=useState('')
 const b=benchmark.summary, w=benchmark.comparison_window
 const label=(s:string)=>s.replaceAll('_',' ')
 const list=Object.entries(snapshot.markets).filter(([k,m])=> (k+' '+m.name).toLowerCase().includes(query.toLowerCase()))
 return <section>
  <div className="box"><h2>Coverage is not certification</h2>
   <p>Initial inventory completed for 21 priority markets. No market has full certification. A configured route is not a successful collection. The dated samples below come from the historical audit; incomplete extraction, blocked and unattempted sources do not establish an absence of developments.</p>
   <p>Snapshot: {snapshot.asOf} · audit {snapshot.runDate}. Separate future rolling seven-day monitoring from the historical register.</p>
   <p>158 original markets remain searchable. Only 61 exact original heat-map assignments were recoverable; remaining original assignments are unknown, not unregulated. AI regulation uses its own lens.</p>
   <label>Search coverage jurisdiction <input value={query} onChange={e=>setQuery(e.target.value)}/></label>
  </div>
  <section className="box">
   <h2>Independent known-positive checks</h2>
   <p>{b.cases} independently sourced examples across {Object.keys(benchmark.markets).length} jurisdictions · reviewed {benchmark.as_of}. {b.any_dashboard_reference} have a source reference in the current dashboard; {(b.dashboard_events as Record<string,number>).dated_event||0} have matching jurisdiction, date and event type.</p>
   <p><b>Previous seven-date comparison ({w.from} to {w.through}):</b> Of {w.cases} known examples, the original selected weekly archive had {(w.legacy_events as Record<string,number>).dated_event||0} dated event matches, {(w.legacy_events as Record<string,number>).url_date_missing||0} source links without the required date, and {(w.legacy_events as Record<string,number>).no_matching_url||0} without a matching source link. The reviewed dashboard has {(w.dashboard_events as Record<string,number>).dated_event||0} dated event matches. This is a selected-record comparison, not scraper recall.</p>
   <p><b>Actual collector corpus:</b> {benchmark.source_corpus_evaluated?'Supplied corpus checked; see review report.':'Not evaluated in this snapshot. Primary source verification and dashboard presence do not prove automated collection.'} The hand-selected examples are not a representative population, and no market is certified.</p>
  </section>
  <section className="box">
   <h2>Actual public-source retrieval tests</h2>
   <p>The original cohort of 45 known-positive examples returned 33 initially. After targeted parser repairs and independent official alternatives, 38 returned source material: {probe.outcomes['full extraction and cues match']} had full parser output and matching short evidence cues, {probe.outcomes['partial PDF sample']} were explicitly partial PDFs, and {probe.outcomes['not retrieved']} still failed. A direct known-source fetch is not discovery or exhaustive recall.</p>
   <p><b>Second cohort:</b> {probe.supplemental.retrieved} of {probe.supplemental.cases} cases across {probe.supplemental.unique_primary_documents} documents returned matching source material, including {probe.supplemental.full_extraction} full parser outputs and {probe.supplemental.partial_ocr} partial OCR cases. {probe.supplemental.answer_or_issue_dates_recovered} question/answer or issue dates were extracted; one Thai statement date was verified through the official dated list. The first two cohorts yielded 52 of 59 cases, seven original anchors remain unretrieved.</p>
   <p><b>Third cohort:</b> {probe.third.retrieved} of {probe.third.cases} cases across {probe.third.unique_primary_documents} documents returned matching source material, {probe.third.full_extraction} full parser outputs and {probe.third.partial_pdf_sample} partial PDF samples. Two Malaysian checks are blocked. Across all three cohorts, 64 of 73 returned source material (55 full, five partial PDF samples, four partial OCR); nine remain unretrieved. No population-wide recall estimate.</p>
   <p><b>Targeted Nepal PDF recheck:</b> {probe.targeted_pdf_recheck.cue_status.all_match} of {probe.targeted_pdf_recheck.cases} evidence-page cues matched after a single PDF download and forced Nepali OCR. Pages 77 and 82 were checked independently; docket numbers were visually confirmed separately, and no court date was inferred. This is not full-document extraction or a new benchmark cohort.</p>
   <p><b>Fair continuation live test:</b> {probe.fair_replays.three_routes.routes} routes attempted in {probe.fair_replays.three_routes.seconds} seconds; {probe.fair_replays.three_routes.discovery_requests} initial requests and {probe.fair_replays.three_routes.drain_requests} continuation requests recovered {probe.fair_replays.three_routes.documents} documents, including {probe.fair_replays.three_routes.pdf_text} PDF text and {probe.fair_replays.three_routes.partial_ocr} partial OCR. One route explicitly empty; {probe.fair_replays.three_routes.unattempted} known tasks unattempted, plus two partial OCR retries. Separate Thai test: {probe.fair_replays.thailand.requests} requests across two new routes, two current ETDA articles, one failed request, four undated MDES exceptions at that replay. Corrected date parser subsequently verified two known historical consultation openings. These are bounded samples, not full coverage.</p>
   <p><b>Rajya Sabha (India):</b> {probe.rajya_sabha.indexed_questions} unique question/PDF references from latest session ({probe.rajya_sabha.per_date} on each of 21–24 December), previous session returned empty. {probe.rajya_sabha.requests} logical requests in a bounded {probe.rajya_sabha.bounded_seconds}-second replay produced {probe.rajya_sabha.documents} PDFs ({probe.rajya_sabha.pdf_text} text, one partial OCR); {probe.rajya_sabha.unattempted} unattempted plus one OCR retry. Known Q472 retrieved. Separate actual Q224 print/index year conflict is quarantined, not a verified new development. Earlier sessions and blocked date-helper remain unverified.</p>
   <p><b>Senate of Canada:</b> {probe.canada_senate.routes} new official chamber calendars; all three scoped empty for 20–26 December (three requests, zero failures). Last sitting 16 December; actual adjournment to 2 February. Historical 10–16 December replay fetched {probe.canada_senate.historic_documents} full debate/journal/order-paper documents across four sitting dates in {probe.canada_senate.historic_requests} requests, zero failures. Order papers are agenda and pending-question evidence, not completed activity. Other committees and channels remain uncertified.</p>
   <p>These checks ran on 28 December HKT. A successful transport or cue match is not a legal completeness statement. Failure is not an absence of regulation.</p>
   <details><summary>Observed source repairs and remaining failures</summary>{probe.index_repairs.map(r=><p key={r.market+r.source}><b>{r.market}:</b> {r.result} <a href={r.source} target="_blank" rel="noreferrer">Official route</a></p>)}</details>
  </section>
  {list.map(([code,m])=><details key={code} className="box"><summary>{m.name} · {code} · {m.gates} open gates</summary><p><Link to={'/explore/markets/'+code}>Open market profile</Link></p>
   <p>Recorded route conditions: {Object.entries(m.health).map(([k,v])=>k.replaceAll('_',' ')+': '+v).join(' · ') || 'No proof'}</p>
   <p>Restricted or throttled routes: {m.errorsAccess}. Attributed positions: {m.positions}.</p>
   <div style={{overflowX:'auto'}}><table><thead><tr><th>Channel</th><th>Configured</th><th>Attempted</th><th>Sampled</th><th>In-window sample</th></tr></thead><tbody>{Object.entries(m.channels).map(([name,c])=><tr key={name}><td>{name.replaceAll('_',' ')}</td><td>{c.configured}</td><td>{c.attempted}</td><td>{c.document_sample}</td><td>{c.window_sample}</td></tr>)}</tbody></table></div>
   <p>Recorded errors: {Object.entries(m.errors).map(([k,v])=>k+': '+v).join(' · ')||'No errors recorded; not proof of completeness'}</p>
   {benchmark.cases.some(c=>c.market===code)&&<details><summary>Known-positive source checks</summary>
    <div style={{overflowX:'auto'}}><table><thead><tr><th>Primary-source anchor</th><th>Original selected archive</th><th>Reviewed dashboard</th><th>Direct probe</th><th>Actual corpus</th></tr></thead><tbody>
    {benchmark.cases.filter(c=>c.market===code).map(c=><tr key={c.id}><td><a href={c.url} target="_blank" rel="noreferrer">{c.title}</a><br/><small>{c.event_date||'Date unverified'} · {label(c.channel)}</small></td><td>{label(c.legacy_event)}</td><td>{label(c.dashboard_event)}{c.inventory.length>0&&<><br/><small>{c.inventory.map(label).join(', ')}</small></>}</td><td>{probe.cases.find(p=>p.id===c.id)?.status||'not evaluated'}</td><td>{label(c.corpus)}</td></tr>)}
    </tbody></table></div></details>}

  </details>)}
 </section>
}
