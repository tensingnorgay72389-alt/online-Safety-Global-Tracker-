import LocalQueue from './LocalQueue'
export default function Inbox() {
  const local=location.protocol==='http:' && location.hostname==='127.0.0.1' && ['5190','5191'].includes(location.port)
  const chart=<p><a href={import.meta.env.BASE_URL+'diagrams/intake-flow.pdf'} target="_blank" rel="noreferrer">View collection &amp; intake workflow (PDF) ↗</a></p>
  if(!local) return <section className="box"><h2>Private intake</h2><p>URL, text and JSON batch submissions from Helios, Hermes or another assistant are available in the separately run, loopback-only private intake. This public dashboard has no writable endpoint. Run the local intake documented in the repository; do not paste confidential information into a public page.</p>{chart}</section>
  return <>{chart}<LocalQueue/></>
}
