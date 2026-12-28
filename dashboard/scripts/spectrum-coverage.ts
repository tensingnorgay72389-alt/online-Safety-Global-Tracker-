import fs from 'node:fs'
import {events,namedStakeholders,weeklyMarkets,instruments,isPrimary,canonical} from '../src/explore/model.ts'
import {positionItems,availablePropositions,spectrumRows,spectrumSourceAccepted} from '../src/explore/spectrumModel.ts'
export function buildSpectrumCoverage(){
  const roster=namedStakeholders()
  const safe=(url:string,e?:Parameters<typeof spectrumSourceAccepted>[1])=>spectrumSourceAccepted(url,e,isPrimary,canonical)
  const rows=[...weeklyMarkets].sort().map(market=>{
    const actors=roster.filter(a=>a.market===market)
    const items=positionItems(events.filter(e=>e.market===market))
    const propositions=availablePropositions(items,new Set(actors.map(a=>a.id)),instruments,safe)
    const classified=new Set<string>();let multiActorPropositions=0
    for(const p of propositions){
      const matches=spectrumRows(actors,items,p,safe).filter(r=>r.band!=='Not classified')
      if(matches.length>=2)multiActorPropositions++
      for(const r of matches)classified.add(r.actor.id)
    }
    return {market,named:actors.length,classified:classified.size,propositions:propositions.length,multiActorPropositions}
  })
  return {jurisdictions:rows.length,withClassified:rows.filter(r=>r.classified>0).length,named:rows.reduce((n,r)=>n+r.named,0),classified:rows.reduce((n,r)=>n+r.classified,0),multiActorPropositions:rows.reduce((n,r)=>n+r.multiActorPropositions,0),rows}
}
if(process.argv.includes('--write')){
  const date=process.argv[process.argv.indexOf('--write')+1]
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))throw Error('Supply recorded review date.')
  const metrics=buildSpectrumCoverage()
  const output={asOf:date,...metrics,note:'Explicit positions are recorded separately from stakeholder interests, questions, sponsorship and attendance. Coverage counts are not a census of all public statements; absence of evidence does not mean neutrality.'}
  fs.writeFileSync(new URL('../src/explore/spectrumCoverage.json',import.meta.url),JSON.stringify(output,null,2)+'\n')
  console.log({jurisdictions:metrics.jurisdictions,withClassified:metrics.withClassified,named:metrics.named,classified:metrics.classified,comparable:metrics.multiActorPropositions})
}
