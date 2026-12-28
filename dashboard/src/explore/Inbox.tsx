import LocalQueue from './LocalQueue'
import { Link } from 'react-router-dom'
export default function Inbox() {
  const local=location.protocol==='http:' && location.hostname==='127.0.0.1' && ['5190','5191'].includes(location.port)
  const chart=<p><a href={import.meta.env.BASE_URL+'diagrams/intake-flow.pdf'} target="_blank" rel="noreferrer">View collection &amp; intake workflow (PDF) ↗</a></p>
  if(!local) return <section className="box"><h2>Private intake</h2><p>Submit a URL, text, or JSON batch using the private local intake. This dashboard is read-only. Do not include confidential information in a public submission.</p><p><Link to="/explore/coverage">Intake workflow and source quality →</Link></p></section>
  return <>{chart}<LocalQueue/></>
}
