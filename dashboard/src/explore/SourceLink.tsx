import audit from './sourceLinkAudit.json'

type LinkCheck = {state:string;note:string}
const checks = audit.links as Record<string,LinkCheck>
const descriptions:Record<string,string> = {
  mirror_verified: 'Readable reproduction',
  exact_locator: 'Exact speech locator · link not individually checked',
  verified_debate: 'Official debate · locate speaker',
  verified_document: 'Document link checked',
  retrieved: 'Publisher document retrieved',
  machine: 'Raw source data',
  blocked: 'Direct access restricted',
  access_unconfirmed: 'Access not confirmed',
  context: 'Context only',
  sitting: 'Whole sitting · see contribution reference',
  superseded: 'Previous link · superseded',
}
export function sourceLinkCheck(url:string) {return checks[url]}
export default function AuditedSource({url,label='Source'}:{url:string;label?:string}){
  let safe=false
  try {const u=new URL(url);safe=['https:','http:'].includes(u.protocol)&&!u.username&&!u.password&&u.hostname.includes('.')&&!/\.(local|localhost|internal)$/.test(u.hostname)&&!/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)} catch {}
  if(!safe)return <small>Source needs review</small>
  const check=checks[url]
  const isMirror=check?.state==='mirror_verified'||check?.state==='exact_locator'
  const actualLabel=isMirror?'Read contribution':check?.state==='machine'?'Raw source data':check?.state==='superseded'?'Previous source link':label
  return <span className="audited-source"><a href={url} target="_blank" rel="noreferrer" title={check?.note}>{actualLabel} ↗</a>{check&&<small className="source-check" title={check.note}> · {descriptions[check.state]||'Source check pending'}</small>}</span>
}
