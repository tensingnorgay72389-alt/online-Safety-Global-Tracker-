import type { Actor, ActorCategory, Item } from './model.ts'

// Position in the diagram is based solely on the recorded institutional role.
// Court bodies are distinct evidence-linked institutions, never inferred people.
export const ringGroups = [
  { id:'heads', label:'President / prime minister', short:'Head of government', ring:'Center' },
  { id:'ministers', label:'Government ministers / equivalents', short:'Ministers', ring:'Middle' },
  { id:'regulators', label:'Regulators', short:'Regulators', ring:'Middle' },
  { id:'courts', label:'Courts / judiciary', short:'Courts', ring:'Middle' },
  { id:'legislators', label:'Politicians / legislators', short:'Politicians / legislators', ring:'Outer' },
  { id:'officials', label:'Other named government officials', short:'Other officials', ring:'Additional' },
  { id:'others', label:'Other named stakeholders', short:'Other stakeholders', ring:'Additional' },
  { id:'unclear', label:'Role requires confirmation', short:'Unconfirmed roles', ring:'Additional' },
] as const
export type RingGroup = typeof ringGroups[number]['id']
export type RingEntry = {
  id:string
  name:string
  group:RingGroup
  actor?:Actor
  evidence:Item[]
}
const groupsByCategory:Record<ActorCategory,RingGroup>={
  'President / prime minister':'heads',
  'Government ministers / equivalents':'ministers',
  'Politicians / legislators':'legislators',
  'Regulators':'regulators',
  'Other named government officials':'officials',
  'Other named stakeholders':'others',
  'Role requires confirmation':'unclear',
}
const courtJudicialRole = /^(?:chief (?:justice|judge)|(?:associate |senior |district |circuit |supreme court )?(?:judge|justice)|magistrate|presiding judge)(?:\s+of\s+.+|\s*[·|,].*|$)/i
export function ringForActor(actor:Actor,category:ActorCategory):RingGroup{
  const latest=[...actor.roles].sort((a,b)=>b.date.localeCompare(a.date))[0]
  if(latest && courtJudicialRole.test(latest.role.trim())) return 'courts'
  return groupsByCategory[category]
}

// Full names below correspond only to reviewed, source-attributed judicial actions.
// An application, complaint, litigant description, or court-enforceable undertaking
// alone does not establish an action of the court. Future additions need reviewed IDs.
const judicialAuthorities:Record<string,{name:string;host:string}>={
  'NP-NTA-GAME-2076-INTERIM':{name:'Supreme Court of Nepal',host:'supremecourt.gov.np'},
  'NP-NTA-TELEGRAM-20260120':{name:'Supreme Court of Nepal',host:'supremecourt.gov.np'},
  'PK-PUBG-IHC-20200724':{name:'Islamabad High Court',host:'mis.ihc.gov.pk'},
  'KR-PIPC-FACEBOOK-20250313':{name:'Supreme Court of Korea',host:'pipc.go.kr'},
  'US-TX-SB2420-APPEAL-STAY-20260604':{name:'U.S. Court of Appeals for the Fifth Circuit',host:'www.ca5.uscourts.gov'},
  'US-TX-SB2420-SCOTUS-20260706':{name:'Supreme Court of the United States',host:'www.supremecourt.gov'},
  'US-TX-HB18-ENBANC-20261028':{name:'U.S. Court of Appeals for the Fifth Circuit',host:'www.ca5.uscourts.gov'},
  'US-CA-AB2273-CA9-20260312':{name:'U.S. Court of Appeals for the Ninth Circuit',host:'cdn.ca9.uscourts.gov'},
  'US-CA-AADC-APPEAL-20240816':{name:'U.S. Court of Appeals for the Ninth Circuit',host:'cdn.ca9.uscourts.gov'},
  'US-FL-HB3-APPEAL-20261014':{name:'U.S. Court of Appeals for the Eleventh Circuit',host:'media.ca11.uscourts.gov'},
  'US-AR-ACT900-PI-20260420':{name:'U.S. District Court for the Western District of Arkansas',host:'www.govinfo.gov'},
  'NL-EA-LOOTBOX-20220309':{name:'Council of State of the Netherlands',host:'www.raadvanstate.nl'},
  'AT-OGH-LOOTBOX-20251218':{name:'Supreme Court of Austria',host:'www.ris.bka.gv.at'},
  'DE-VG32-L25-L26-20250424':{name:'Administrative Court of Berlin',host:'www.berlin.de'},
}
export function stakeholderRingEntries(market:string,actors:Actor[],rows:Item[],categorize:(actor:Actor)=>ActorCategory):RingEntry[]{
  const scoped=rows.filter(row=>row.market===market)
  const byActor=new Map<string,Item[]>()
  for(const row of scoped){
    if(row.actor) byActor.set(row.actor,[...(byActor.get(row.actor)||[]),row])
  }
  const entries:RingEntry[]=actors.filter(a=>a.market===market && a.type==='Person').map(actor=>({
    id:actor.id,name:actor.name,actor,group:ringForActor(actor,categorize(actor)),
    evidence:(byActor.get(actor.id)||[]).sort((a,b)=>b.date.localeCompare(a.date)),
  }))
  const courts=new Map<string,RingEntry>()
  for(const row of scoped){
    const authority=judicialAuthorities[row.id]
    if(!authority)continue
    try { if(new URL(row.url).hostname!==authority.host)continue } catch {continue}
    const id=market+'~court~'+authority.name
    const court=courts.get(id)||{id,name:authority.name,group:'courts' as const,evidence:[]}
    court.evidence.push(row)
    courts.set(id,court)
  }
  return [...entries,...courts.values()].map(entry=>({...entry,evidence:entry.evidence.sort((a,b)=>b.date.localeCompare(a.date))})).sort((a,b)=>a.name.localeCompare(b.name))
}

// The map shows a reproducible, capped subset: most linked records, then name.
// A single-role filter can use the full appropriate orbit; nothing overlaps
// the center or suggests a numerical influence score.
export const chartRingGroups:RingGroup[]=['heads','ministers','regulators','courts','legislators']
export type RingMarker={entry:RingEntry;x:number;y:number;initials:string}
function markerInitials(name:string){
  const words=name.trim().split(/\s+/).map(word=>word.replace(/[^\p{L}\p{N}]/gu,'')).filter(Boolean)
  if(!words.length)return '?'
  const chars=words.length===1?[...words[0]].slice(0,2):[...words[0]].slice(0,1).concat([...words.at(-1)!].slice(0,1))
  return chars.join('').toLocaleUpperCase()
}
export function ringMarkers(entries:RingEntry[],selected:RingGroup|''):RingMarker[]{
  const result:RingMarker[]=[]
  for(const id of chartRingGroups){
    if(selected&&selected!==id)continue
    const group=entries.filter(e=>e.group===id).sort((a,b)=>b.evidence.length-a.evidence.length||a.name.localeCompare(b.name))
    const limit=id==='heads'?3:id==='legislators'?16:selected?14:id==='ministers'?5:3
    const shown=group.slice(0,limit)
    shown.forEach((entry,index)=>{
      let x=200,y=200
      if(id==='heads'){
        if(shown.length===2){x=178+44*index}
        if(shown.length===3){const angle=(-90+120*index)*Math.PI/180;x+=29*Math.cos(angle);y+=29*Math.sin(angle)}
      }else{
        const radius=id==='legislators'?172:114
        const full=id==='legislators'||!!selected
        const range=id==='ministers'?[-130,-50]:id==='regulators'?[145,195]:[-15,35]
        const degrees=full?-90+360*index/shown.length:shown.length===1?(range[0]+range[1])/2:range[0]+(range[1]-range[0])*index/(shown.length-1)
        const angle=degrees*Math.PI/180
        x+=radius*Math.cos(angle);y+=radius*Math.sin(angle)
      }
      result.push({entry,x,y,initials:markerInitials(entry.name)})
    })
  }
  return result
}
