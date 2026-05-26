import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, GeoJSON, ZoomControl, CircleMarker, Tooltip, useMapEvents } from 'react-leaflet'
import type { GeoJSON as LeafletGeoJSON, Layer, PathOptions } from 'leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { District, DistrictMatch } from '../types/district'
import { ALL_STATIONS, stationColor } from '../data/stations'
import type { Station } from '../data/stations'

const SOCIAL_CLASS_COLORS: Record<string, string> = {
  baja: '#EF4444',
  'media-baja': '#F97316',
  media: '#3B82F6',
  'media-alta': '#8B5CF6',
  alta: '#EC4899',
}

const MATCH_COLORS: Record<string, string> = {
  high: '#16a34a',
  medium: '#ca8a04',
  low: '#9ca3af',
}

interface MapViewProps {
  districts: District[]
  selectedId: string | null
  matches: DistrictMatch[]
  onSelectDistrict: (id: string) => void
}

interface GeoJSONLayerProps extends MapViewProps {
  geoData: GeoJSON.FeatureCollection
}

function GeoJSONLayer({ districts, selectedId, matches, onSelectDistrict, geoData }: GeoJSONLayerProps) {
  const geoJsonRef = useRef<LeafletGeoJSON | null>(null)

  const getDistrict = (geojsonName: string) =>
    districts.find((d) => d.geojsonName === geojsonName || d.barrios?.includes(geojsonName))

  const getMatchLevel = (districtId: string): DistrictMatch['level'] | null => {
    if (matches.length === 0) return null
    return matches.find((m) => m.districtId === districtId)?.level ?? 'low'
  }

  const styleFeature = (feature: GeoJSON.Feature | undefined): PathOptions => {
    if (!feature?.properties) return {}
    const district = getDistrict(feature.properties.name)
    if (!district) return { fillColor: '#94a3b8', fillOpacity: 0.20, weight: 1.5, color: '#fff' }

    const isSelected = district.id === selectedId
    const matchLevel = getMatchLevel(district.id)
    const fillColor = matchLevel
      ? MATCH_COLORS[matchLevel]
      : SOCIAL_CLASS_COLORS[district.socialClass] ?? '#3B82F6'

    return {
      fillColor,
      fillOpacity: isSelected ? 0.55 : 0.30,
      weight: isSelected ? 3 : 1.5,
      color: isSelected ? '#1e293b' : '#ffffff',
    }
  }

  const onEachFeature = (feature: GeoJSON.Feature, layer: Layer) => {
    const district = getDistrict(feature.properties?.name)
    if (!district) return

    layer.bindTooltip(
      `<div style="font-family:system-ui;padding:4px 8px;min-width:140px">
        <strong style="font-size:13px;color:#0f172a">${district.name}</strong>
        <div style="font-size:10px;color:#64748b;margin-top:2px">${district.vibe.slice(0, 45)}…</div>
        <div style="font-size:12px;font-weight:700;margin-top:4px;color:#1d4ed8">
          ~${district.prices.avgMonthlyRent.toLocaleString('es-ES')} €/mes
        </div>
      </div>`,
      { sticky: true, offset: L.point(0, -8) }
    )

    layer.on({
      mouseover(e) {
        const l = e.target as LeafletGeoJSON
        l.setStyle({ fillOpacity: 0.45, weight: 2.5 })
        l.bringToFront()
      },
      mouseout(e) {
        const l = e.target as LeafletGeoJSON
        const dist = getDistrict(feature.properties?.name)
        if (dist?.id === selectedId) {
          l.setStyle({ fillOpacity: 0.55, weight: 3, color: '#1e293b' })
        } else {
          geoJsonRef.current?.resetStyle(l)
        }
      },
      click() {
        onSelectDistrict(district.id)
      },
    })
  }

  const key = `${selectedId ?? 'none'}-${matches.map((m) => m.level[0]).join('')}`

  return (
    <GeoJSON
      key={key}
      ref={geoJsonRef}
      data={geoData}
      style={styleFeature}
      onEachFeature={onEachFeature}
    />
  )
}

// ── Capa de estaciones ────────────────────────────────────────────────────────
type ActiveStationFilter = 'all' | 'metro' | 'cercanias'

function StationsLayer({ filter }: { filter: ActiveStationFilter }) {
  const [zoom, setZoom] = useState(10)

  useMapEvents({
    zoomend(e) {
      setZoom(e.target.getZoom())
    },
  })

  // zoom ≥ 12 → intercambios con etiqueta permanente
  // zoom ≥ 13 → todas las estaciones con etiqueta permanente
  const showInterchangeLabels = zoom >= 12
  const showAllLabels = zoom >= 13

  const stations = ALL_STATIONS.filter((s: Station) => {
    if (filter === 'metro') return s.type === 'metro' || s.type === 'lightrail'
    if (filter === 'cercanias') return s.type === 'cercanias'
    return true
  })

  return (
    <>
      {stations.map((s: Station) => {
        const permanent = s.isInterchange ? showInterchangeLabels : showAllLabels
        return (
          <CircleMarker
            key={s.id}
            center={[s.lat, s.lng]}
            radius={s.isInterchange ? 6 : 4}
            pane="markerPane"
            pathOptions={{
              color: s.isInterchange ? '#1e293b' : stationColor(s),
              fillColor: stationColor(s),
              fillOpacity: 0.9,
              weight: s.isInterchange ? 2 : 1,
            }}
          >
            <Tooltip
              permanent={permanent}
              direction="top"
              offset={[0, -6]}
              opacity={1}
            >
              <div style={{ fontFamily: 'system-ui', padding: '1px 4px' }}>
                <strong style={{ fontSize: permanent ? '10px' : '12px', color: '#0f172a', whiteSpace: 'nowrap' }}>
                  {s.name}
                </strong>
                {!permanent && (
                  <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                    {s.lines.join(' · ')}
                    {s.type === 'cercanias' ? ' · Cercanías' : s.type === 'lightrail' ? ' · ML' : ' · Metro'}
                  </div>
                )}
              </div>
            </Tooltip>
          </CircleMarker>
        )
      })}
    </>
  )
}

function RingRoadsLayer({ geoData }: { geoData: GeoJSON.FeatureCollection }) {
  return (
    <GeoJSON
      key="ring-roads"
      data={geoData}
      style={(feature) => {
        const isM30 = feature?.properties?.name === 'M-30'
        return {
          color: isM30 ? '#ea580c' : '#2563eb',
          weight: isM30 ? 2.5 : 2,
          opacity: isM30 ? 0.8 : 0.7,
          dashArray: isM30 ? '7 4' : '4 5',
          fill: false,
        }
      }}
      onEachFeature={(feature, layer) => {
        const name = feature.properties?.name
        layer.bindTooltip(
          `<span style="font-family:system-ui;font-size:11px;font-weight:700;color:#1e293b">${name}</span>`,
          { sticky: true, offset: L.point(0, -6) }
        )
      }}
    />
  )
}

type StationFilter = 'off' | 'all' | 'metro' | 'cercanias'

const STATION_TOGGLE_LABELS: Record<StationFilter, string> = {
  off: '🚇 Ver estaciones',
  all: '🚇 Todas',
  metro: '🚇 Solo metro',
  cercanias: '🚆 Cercanías',
}

const STATION_TOGGLE_NEXT: Record<StationFilter, StationFilter> = {
  off: 'all',
  all: 'metro',
  metro: 'cercanias',
  cercanias: 'off',
}

export default function MapView({ districts, selectedId, matches, onSelectDistrict }: MapViewProps) {
  const [geoData, setGeoData] = useState<GeoJSON.FeatureCollection | null>(null)
  const [ringRoads, setRingRoads] = useState<GeoJSON.FeatureCollection | null>(null)
  const [stationFilter, setStationFilter] = useState<StationFilter>('off')

  useEffect(() => {
    Promise.all([
      fetch('/madrid-metro.geojson').then((r) => r.json()),
      fetch('/madrid-barrios.geojson').then((r) => r.json()),
      fetch('/ring-roads.geojson').then((r) => r.json()),
    ])
      .then(([metroData, barriosData, ringRoadsData]) => {
        const fragmentedDistricts = ['Centro', 'Moncloa-Aravaca', 'Fuencarral-El Pardo']
        const validMetroFeatures = metroData.features.filter(
          (f: any) => !fragmentedDistricts.includes(f.properties.name)
        )

        const activeBarrios = [
          'Palacio', 'Embajadores', 'Justicia', 'Universidad', 'Sol', 'Cortes',
          'Argüelles', 'Ciudad Universitaria', 'Aravaca', 'Valdemarín', 'Casa de Campo', 'Valdezarza', 'El Plantío',
          'El Pardo', 'Peñagrande', 'Pilar', 'La Paz', 'Valverde', 'Mirasierra', 'El Goloso', 'Fuentelareina'
        ]
        const validBarriosFeatures = barriosData.features.filter((f: any) =>
          activeBarrios.includes(f.properties.name)
        )

        setGeoData({
          type: 'FeatureCollection',
          features: [...validMetroFeatures, ...validBarriosFeatures],
        })
        setRingRoads(ringRoadsData)
      })
      .catch(console.error)
  }, [])

  return (
    <MapContainer
      center={[40.38, -3.73]}
      zoom={10}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com">CARTO</a> &copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
      {geoData && (
        <GeoJSONLayer
          geoData={geoData}
          districts={districts}
          selectedId={selectedId}
          matches={matches}
          onSelectDistrict={onSelectDistrict}
        />
      )}
      {ringRoads && <RingRoadsLayer geoData={ringRoads} />}
      {stationFilter !== 'off' && (
        <StationsLayer filter={stationFilter as ActiveStationFilter} />
      )}

      {/* Botón toggle de estaciones — fuera del mapa para no interferir con eventos */}
      <div
        style={{ position: 'absolute', bottom: '80px', right: '10px', zIndex: 1000 }}
      >
        <button
          onClick={() => setStationFilter((f) => STATION_TOGGLE_NEXT[f])}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-md transition-all ${
            stationFilter !== 'off'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          {STATION_TOGGLE_LABELS[stationFilter]}
          {stationFilter !== 'off' && (
            <span className="ml-1 text-blue-200 font-normal">→ siguiente</span>
          )}
        </button>
      </div>
    </MapContainer>
  )
}
