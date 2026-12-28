import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {mkdtempSync,chmodSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'


const here=fileURLToPath(new URL('.',import.meta.url))
const python=process.env.PRIVATE_INTAKE_PYTHON || fileURLToPath(new URL('../../.venv/bin/python',import.meta.url))
const worker=join(here,'worker.py')
function catalog(m){
 const hosts=new Map()
 const records=[]
 function add(id,market,url,title,date='',instrument='',stage='',deadline='',actor='',actorName='',kind=''){
   records.push([id,market,url||'',title||'',date,instrument,stage,deadline,actor,actorName,kind])
   if(!url?.startsWith('https://'))return
   const host=new URL(url).hostname
   if(hosts.has(host)&&hosts.get(host)!==market)hosts.set(host,'')
   else hosts.set(host,market)
 }
 for(const e of m.events){
   add(e.id,e.market,e.url,e.title,e.date,e.instrument,e.stage,e.deadline,e.actor,m.people.get(e.actor)?.name||'',e.kind)
   for(const link of e.citations||[])if(link!==e.url)add(e.id,e.market,link,e.title,e.date,e.instrument,e.stage,e.deadline,e.actor,m.people.get(e.actor)?.name||'',e.kind)
 }
 for(const law of m.laws)add(law.id,law.jurisdiction_id,law.source_url,law.name)
 const alertURLs=JSON.parse(readFileSync(join(here,'alert_aliases.json'),'utf8'))
 return {markets:Object.fromEntries(m.places),records,hosts:Object.fromEntries(hosts),alertURLs,alerts:Object.keys(alertURLs),
    laws:[...m.instruments].map(([id,x])=>[id,x.name,x.market]),
    people:[...m.people].map(([id,x])=>[id,x.name,x.market])}
}
function call(req,index,testDir){
 return new Promise((resolve,reject)=>{
  const env={PATH:'/usr/bin:/bin',PYTHONNOUSERSITE:'1',PYTHONUTF8:'1'}
  if(testDir)env.INTAKE_TMP=testDir
  const child=spawn(python,['-B',worker,...(testDir?['--test']:[])],{cwd:here,env,stdio:['pipe','pipe','ignore'],timeout:22000})
  let out=''
  child.stdout.setEncoding('utf8')
  child.stdout.on('data',s=>{out+=s;if(out.length>3000000)child.kill()})
  child.on('error',reject)
  child.stdin.on('error',()=>{})
  child.on('close',()=>{try{resolve(JSON.parse(out))}catch{reject(Error('Worker failed'))}})
  child.stdin.end(JSON.stringify({req,index}))
 })
}
export function inbox(m,port,test=false){
 const host='127.0.0.1:'+port,origin='http://'+host
 const index=catalog(m)
 const testDir=test?mkdtempSync(join(tmpdir(),'intake-test-')):null
 if(testDir)chmodSync(testDir,0o700)
 let busy=false
 return async(req,res,next)=>{
  const deny=(status,error)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({ok:false,error}))}
  if(req.headers.host!==host||req.socket.remoteAddress!=='127.0.0.1')return deny(403,'Loopback only')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Referrer-Policy','no-referrer')
  if(!req.url.startsWith('/private-intake'))return next()
  if(req.url!=='/private-intake'||req.method!=='POST'||req.headers.origin!==origin||
      req.headers['x-review-client']!=='local-v1'||req.headers['content-type']!=='application/json'||
      (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return deny(403,'Same-origin requests only')
  if(!Number(req.headers['content-length'])||Number(req.headers['content-length'])>262144)return deny(413,'Request size limit')
  let command
  try{
    const chunks=[]
    for await(const chunk of req)chunks.push(chunk)
    command=JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if(!command||typeof command.action!=='string')throw Error()
  }catch{return deny(400,'Malformed request')}
  // Serialize all mutations. Browsing is still available during a slow retrieval.
  const write=!['list','get','export'].includes(command.action)
  if(write&&busy)return deny(409,'Another save is running. Try again shortly.')
  if(write)busy=true
  try{
   const result=await call(command,index,testDir)
   res.writeHead(result.ok?200:422,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
   res.end(JSON.stringify(result))
  }catch{return deny(503,'Private queue unavailable')}
  finally{if(write)busy=false}
 }
}
