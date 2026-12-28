export const legalReviewDispositions:Record<string,{label:string;note:string;source:string}> = {
  'PH-SBN-20-2424':{
    label:'Senate bill text unavailable · conference pending',
    note:'Official Senate docket and committee report metadata establish the Senate version and pending conference (9 Nov 2026); the exact full third-reading bill was not retrieved. Do not infer final clauses or merge House/Senate versions. No binding duty asserted.',
    source:'https://senate.gov.ph/legislative-documents/committee-reports/636263?congress=20th+Congress',
  },
  'KH-REVIEW-AI-STRATEGY-2026':{
    label:'Draft strategy discussed · text unavailable',
    note:'Official meeting report of 4 Dec 2026 confirms discussion of draft AI strategy 2026–2030, Cloud First and data governance. Original strategy text, adoption and operator duties are not established. Do not infer risk tiers or obligations.',
    source:'https://inspection.gov.kh/archives/25130',
  },
  'JP-EGOV-095261020':{
    label:'Preparatory consultation · no draft binding provisions',
    note:'Cabinet IP Strategy Headquarters requests input on revisions to the 2026 IP Plan and new measures for the 2027 plan. Consultation 25 Dec 2026–25 Jan 2027, 23:59 JST; no actual draft legislative text or specific game/AI obligations.',
    source:'https://www.cas.go.jp/jp/seisakukaigi/titeki2/suisinkeikaku2027/pdf/ikenboshu.pdf',
  },
}
