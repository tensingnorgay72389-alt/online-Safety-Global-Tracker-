import { useEffect, useState } from 'react'
import { getEchartsCountryName } from '../data/isoEchartsMap'
import { type Area, type Market } from './assessments'
import { excluded, label, mapColor } from './baseline'
import states from './states.json'

type Polygon = [number, number][][]
type Feature = {
  properties: { name: string }
  geometry:
    | { type: 'Polygon'; coordinates: Polygon }
    | { type: 'MultiPolygon'; coordinates: Polygon[] }
}
function outline({ geometry }: Feature) {
  const parts =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return parts
    .map((poly) =>
      poly
        .map(
          (ring) =>
            'M' +
            ring
              .map(([x, y]) => x.toFixed(3) + ',' + (-y).toFixed(3))
              .join(' ') +
            'Z',
        )
        .join(''),
    )
    .join('')
}
const views = {
  world: '-180 -85 360 145',
  eu: '-13 -72 50 39',
  us: '-62 6 1030 610',
}
type Shape = { name: string; path: string; point?: [number, number] }
function smallMarketPoint(feature: Feature): [number,number] | undefined {
  const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates
  const points = polygons.flatMap(poly => poly[0] ?? [])
  if (!points.length) return
  const xs = points.map(p=>p[0]), ys = points.map(p=>p[1])
  const left=Math.min(...xs), right=Math.max(...xs), bottom=Math.min(...ys), top=Math.max(...ys)
  // Make small real polygons legible at world scale without displacing their locations.
  if (right-left < 2 && top-bottom < 2) return [(left+right)/2,-(bottom+top)/2]
}
export default function Atlas({
  area,
  rows,
  allRows,
  selected,
  choose,
  seed,
}: {
  seed: boolean
  area: Area
  rows: Market[]
  allRows: Market[]
  selected?: string
  choose: (id: string) => void
}) {
  const [world, setWorld] = useState<Shape[]>([])
  const [error, setError] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [tip, setTip] = useState<Market>()
  useEffect(() => {
    const abort = new AbortController()
    fetch(import.meta.env.BASE_URL + 'maps/world.json', {
      signal: abort.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        setWorld(
          data.features.map((f: Feature) => ({
            name: f.properties.name,
            path: outline(f),
            point: smallMarketPoint(f),
          })),
        )
      })
      .catch(() => {
        if (!abort.signal.aborted) setError(true)
      })
    return () => abort.abort()
  }, [])
  const shapes: Shape[] = area === 'us' ? Object.values(states) : world
  const names = new Map(
    rows.map((r) => [
      area === 'us' ? r.name : getEchartsCountryName(r.id) || r.name,
      r,
    ]),
  )
  const fullNames = new Set(allRows.map(r=>area==='us'?r.name:getEchartsCountryName(r.id)||r.name))
  const items = shapes.map((s) => ({
    ...s,
    row: names.get(s.name),
  }))
  const active = items.filter((s) => s.row && s.row.id === selected)
  return (
    <div className="atlas" onMouseLeave={() => setTip(undefined)}>
      <div className="zoom">
        <button
          aria-label="Zoom in"
          disabled={zoom === 4}
          onClick={() => setZoom(zoom + 1)}
        >
          +
        </button>
        <button
          aria-label="Zoom out"
          disabled={zoom === 1}
          onClick={() => setZoom(zoom - 1)}
        >
          −
        </button>
      </div>
      {tip && rows.includes(tip) && (
        <div className="maptip">
          {tip.name} · {seed && excluded.includes(tip.id) ? 'N.A.' : !seed && tip.baselineEvidence ? 'Uncertain: regulatory status not established' : label(tip.band, seed)}
        </div>
      )}
      {error && area !== 'us' && (
        <p>Map unavailable. Use the market list below.</p>
      )}
      <div className="scrollmap">
        <svg
          role="group"
          aria-label="Regulation map. All markets can also be selected in the list below."
          viewBox={views[area]}
          style={{ width: zoom * 100 + '%', height: zoom * 100 + '%' }}
        >
          <defs>
            <pattern
              id="unrated"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform={`scale(${area === 'world' ? 0.32 : area === 'eu' ? 0.09 : 1.4})`}
            >
              <rect width="6" height="6" fill={seed ? "#e6e9ee" : "#dce8fb"} />
              <path
                d="M-1 1L1 -1 M0 6L6 0 M5 7L7 5"
                stroke={seed ? "#cbd1d8" : "#b7cdeb"}
                strokeWidth="1.25"
              />
            </pattern>
          </defs>
          {items.map(({ name, path, row }, i) => (
            <path
              key={name + i}
              aria-label={row ? row.name + ': ' + (seed && excluded.includes(row.id) ? 'N.A.' : !seed && row.baselineEvidence ? 'Uncertain: regulatory status not established' : label(row.band, seed)) : undefined}
              role={row ? 'button' : undefined}
              tabIndex={row ? 0 : undefined}
              onFocus={() => setTip(row)}
              onBlur={() => setTip(undefined)}
              onKeyDown={(e) => { if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(row.id) } }}
              data-market={row?.id}
              d={path}
              fillRule="evenodd"
              stroke={row ? 'white' : '#d3dde8'}
              strokeWidth={row ? 0.85 : 0.55}
              vectorEffect="non-scaling-stroke"
              fill={
                !row
                  ? seed && area !== 'us' && !fullNames.has(name) ? mapColor('grey',true) : '#fafcff'
                  : row.band === 'none' && !seed
                    ? 'url(#unrated)'
                    : mapColor(row.band,seed)
              }
              onMouseEnter={() => setTip(row)}
              onMouseLeave={() => setTip(undefined)}
              onClick={() => {
                if (row) choose(row.id)
              }}
            >{row && <title>{row.name}</title>}</path>
          ))}
          {area === 'world' && items.filter(s=>s.point && s.row).map(({name,row,point})=>(
            <circle key={name+'-marker'} data-market-marker={row!.id} aria-hidden="true"
              cx={point![0]} cy={point![1]} r={0.9}
              fill={row!.band==='none' && !seed ? 'url(#unrated)' : mapColor(row!.band,seed)}
              stroke={row!.id===selected ? '#00225A' : '#62748a'} strokeWidth={0.8} vectorEffect="non-scaling-stroke"
              onMouseEnter={()=>setTip(row)} onMouseLeave={()=>setTip(undefined)}
              onClick={()=>choose(row!.id)} style={{cursor:'pointer'}}>
              <title>{row!.name}</title>
            </circle>
          ))}
          {active.map((s) => (
            <path
              key={s.name}
              pointerEvents="none"
              d={s.path}
              fill="none"
              stroke="#00225A"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
      <span className="mapkey">{seed ? 'Gray: N.A. or outside the market inventory. White: excluded by the current filter.' : 'Purple: uncertain or unresolved regulatory status. White: outside current selection or market inventory.'}</span>
    </div>
  )
}
