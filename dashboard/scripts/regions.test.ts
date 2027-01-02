import assert from 'node:assert/strict'
import { regionFor, matchesRegion, regionOptions } from '../src/data/regions.ts'
import { displayMarkets } from '../src/overview/baseline.ts'
import { events, matches, associatedMarkets, directory } from '../src/explore/model.ts'
import { prepareDevelopments, filterDevelopments, developmentWindow } from '../src/explore/developmentModel.ts'
const inventory=displayMarkets('inventory','safety',[],true)
assert.equal(inventory.length,158)
assert.equal(inventory.filter(m=>regionFor(m.id)==='other').length,0)
assert.equal(regionOptions.reduce((sum,[r])=>sum+inventory.filter(m=>matchesRegion(m.id,r)).length,0),158)
assert.equal(regionFor('EU'),'europe')
assert.equal(regionFor('US-CA'),'north-america')
assert.equal(regionFor('BR'),'latin-america')
assert.equal(regionFor('TR'),'mena')
assert.equal(regionFor('SG'),'apac')
assert.equal(regionFor('ZA'),'africa')
assert.equal(regionFor('KZ'),'central-asia')
const apac=events.filter(e=>matches(e,{region:'apac'}))
assert.ok(apac.length>0 && apac.every(e=>associatedMarkets(e).some(m=>matchesRegion(m,'apac'))))
const inMarket=events.filter(e=>matches(e,{region:'apac',market:'SG'}))
assert.ok(inMarket.length>0 && inMarket.every(e=>associatedMarkets(e).includes('SG')))
const all=prepareDevelopments()
const period=developmentWindow('week')
const week=filterDevelopments(all,{period:'week',includeHistory:true,region:'apac'})
assert.ok(week.every(d=>d.event.date>=period.from && d.event.date<=period.through && associatedMarkets(d.event).some(m=>matchesRegion(m,'apac'))))
assert.ok([...directory.keys()].every(m=>regionOptions.some(([r])=>r===regionFor(m))))
console.log('Region classifications and filters verified across all 158 markets; weekly event window preserved.')
