// Export only public dashboard event metadata, not evidence passages or user entries.
import {events} from '../src/explore/model.ts'
console.log(JSON.stringify(events.map(({id,market,date,kind,url})=>({id,market,date,kind,url}))))
