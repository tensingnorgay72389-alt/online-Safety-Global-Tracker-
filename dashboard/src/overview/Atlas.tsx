import { useEffect, useState } from 'react'
import { getEchartsCountryName } from '../data/isoEchartsMap'
import { bands, members, type Area, type Market } from './assessments'
import { excluded, label } from './baseline'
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
const euShapes = members.map(getEchartsCountryName)
const omitted = excluded.map(getEchartsCountryName)
type Shape = { name: string; path: string }
export default function Atlas({
  area,
  rows,
  selected,
  choose,
  seed,
}: {
  seed: boolean
  area: Area
  rows: Market[]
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
          })),
        )
      })
      .catch(() => {
        if (!abort.signal.aborted) setError(true)
      })
    return () => abort.abort()
  }, [])
  const shapes = area === 'us' ? Object.values(states) : world
  const names = new Map(
    rows.map((r) => [
      area === 'us' ? r.name : getEchartsCountryName(r.id) || r.name,
      r,
    ]),
  )
  const items = shapes.map((s) => ({
    ...s,
    row:
      area === 'world' &&
      euShapes.includes(s.name) &&
      !(seed && omitted.includes(s.name))
        ? names.get('European Union')
        : names.get(s.name),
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
          {tip.name} · {label(tip.band, seed)}
        </div>
      )}
      {error && area !== 'us' && (
        <p>Map unavailable. Use the market list below.</p>
      )}
      <div className="scrollmap">
        <svg
          role="img"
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
              <rect width="6" height="6" fill="#dce8fb" />
              <path
                d="M-1 1L1 -1 M0 6L6 0 M5 7L7 5"
                stroke="#b7cdeb"
                strokeWidth="1.25"
              />
            </pattern>
          </defs>
          {items.map(({ name, path, row }, i) => (
            <path
              key={name + i}
              data-market={row?.id}
              d={path}
              fillRule="evenodd"
              stroke={row ? 'white' : '#d3dde8'}
              strokeWidth={row ? 0.85 : 0.55}
              vectorEffect="non-scaling-stroke"
              fill={
                !row
                  ? '#fafcff'
                  : row.band === 'none'
                    ? 'url(#unrated)'
                    : bands[row.band][1]
              }
              onMouseEnter={() => setTip(row)}
              onMouseLeave={() => setTip(undefined)}
              onClick={() => {
                if (row) choose(row.id)
              }}
            />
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
      <span className="mapkey">White · Outside selection</span>
    </div>
  )
}
