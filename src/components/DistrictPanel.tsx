import { useEffect, useState } from 'react'
import type { District, DistrictMatch } from '../types/district'
import { MADRID_AVG_RENT_PER_M2 } from '../data/districts'
import { fetchDistrictNews, formatNewsDate } from '../api/news'
import type { NewsArticle } from '../api/news'
import { getStreetViewUrl } from '../utils/streetView'

interface Props {
  district: District | null
  onClose: () => void
  matchScore?: DistrictMatch
}

const SCORE_LABELS: Record<string, { label: string; icon: string }> = {
  commerceDensity: { label: 'Comercios y restaurantes', icon: '🛍️' },
  transport: { label: 'Transporte público', icon: '🚇' },
  parking: { label: 'Aparcamiento', icon: '🚗' },
  schools: { label: 'Colegios y educación', icon: '🏫' },
  multicultural: { label: 'Diversidad cultural', icon: '🌍' },
  carTraffic: { label: 'Tráfico de coches', icon: '🚦' },
  parks: { label: 'Parques y zonas verdes', icon: '🌳' },
  safety: { label: 'Seguridad', icon: '🛡️' },
}

const SOCIAL_CLASS_LABELS: Record<string, { label: string; color: string }> = {
  baja: { label: 'Clase trabajadora', color: 'bg-orange-100 text-orange-800' },
  'media-baja': { label: 'Clase media-baja', color: 'bg-yellow-100 text-yellow-800' },
  media: { label: 'Clase media', color: 'bg-blue-100 text-blue-800' },
  'media-alta': { label: 'Clase media-alta', color: 'bg-purple-100 text-purple-800' },
  alta: { label: 'Clase alta', color: 'bg-rose-100 text-rose-800' },
}

function ScoreBar({ score, label, icon }: { score: number; label: string; icon: string }) {
  const pct = (score / 5) * 100
  const color = score >= 4 ? 'bg-emerald-500' : score >= 3 ? 'bg-amber-400' : 'bg-red-400'
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-600 flex items-center gap-1.5">
          <span>{icon}</span>{label}
        </span>
        <span className="text-sm font-semibold text-gray-800">{score}/5</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

const MATCH_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  high: { bg: 'bg-green-100', text: 'text-green-800', label: '🟢 Alta compatibilidad' },
  medium: { bg: 'bg-amber-100', text: 'text-amber-800', label: '🟡 Compatibilidad media' },
  low: { bg: 'bg-gray-100', text: 'text-gray-600', label: '⚪ Baja compatibilidad' },
}

export default function DistrictPanel({ district, onClose, matchScore }: Props) {
  // Noticias recientes — hooks must be called unconditionally, before any early return
  const [news, setNews] = useState<NewsArticle[]>([])
  const [newsLoading, setNewsLoading] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (!district) return
    setNews([])
    setNewsLoading(true)
    setImgError(false)
    fetchDistrictNews(district.name).then((articles) => {
      setNews(articles)
      setNewsLoading(false)
    })
  }, [district?.id, district?.name])

  if (!district) return null

  const { avgMonthlyRent, rentPerM2, avgM2 } = district.prices
  const madridAvg = MADRID_AVG_RENT_PER_M2
  const priceDiff = ((rentPerM2 - madridAvg) / madridAvg) * 100
  const priceTag =
    priceDiff > 10
      ? { label: 'Por encima de la media', color: 'text-red-600' }
      : priceDiff < -10
      ? { label: 'Por debajo de la media', color: 'text-emerald-600' }
      : { label: 'En la media de Madrid', color: 'text-amber-600' }

  const socialInfo = SOCIAL_CLASS_LABELS[district.socialClass]
  const metroLines = district.transport.metro
  const cercaniaLines = district.transport.cercanias

  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 py-4 flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{district.name}</h2>
          <p className="text-sm text-gray-500 mt-0.5 italic">"{district.vibe}"</p>
        </div>
        <button
          onClick={onClose}
          className="ml-3 mt-0.5 text-gray-400 hover:text-gray-700 transition-colors text-xl leading-none"
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>

      {/* Street View */}
      {district.streetView && (() => {
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
        const url = apiKey ? getStreetViewUrl(district.streetView) : ''
        if (!apiKey) return (
          <div className="mx-5 mt-4 flex items-center justify-center h-36 bg-gray-100 rounded-xl text-xs text-gray-400">
            Añade <code className="mx-1 bg-gray-200 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> en .env.local para ver fotos
          </div>
        )
        if (imgError) return (
          <div className="mx-5 mt-4 flex items-center justify-center h-36 bg-gray-100 rounded-xl text-xs text-gray-400">
            Sin cobertura de Street View en esta zona
          </div>
        )
        const { lat, lng, heading = 90 } = district.streetView
        const mapsUrl = `https://www.google.com/maps?layer=c&cbll=${lat},${lng}&cbp=12,${heading},,0,0`
        return (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="block mx-5 mt-4 relative rounded-xl overflow-hidden bg-gray-100 group"
            style={{ paddingTop: '56.25%' }}
            title="Ver en Google Street View"
          >
            <img
              src={url}
              alt={`Calle representativa de ${district.name}`}
              className="absolute inset-0 w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-end justify-end p-2">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 text-gray-800 text-xs font-medium px-2 py-1 rounded-lg flex items-center gap-1">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                Abrir en Street View
              </span>
            </div>
          </a>
        )
      })()}

      <div className="px-5 py-4 space-y-6">
        {/* Match score (si hay preferencias) */}
        {matchScore && (
          <div className={`flex items-center justify-between px-3 py-2 rounded-xl ${MATCH_STYLE[matchScore.level].bg}`}>
            <span className={`text-sm font-semibold ${MATCH_STYLE[matchScore.level].text}`}>
              {MATCH_STYLE[matchScore.level].label}
            </span>
            <span className={`text-lg font-bold ${MATCH_STYLE[matchScore.level].text}`}>
              {matchScore.score}%
            </span>
          </div>
        )}

        {/* Badge clase social */}
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${socialInfo.color}`}>
          {socialInfo.label}
        </span>

        {/* Barrios */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-2">
            🏘️ Barrios del distrito ({district.barrios.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {district.barrios.map((b) => (
              <span
                key={b}
                className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs rounded-full transition-colors cursor-default"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Descripción */}
        <p className="text-sm text-gray-600 leading-relaxed">{district.description}</p>

        {/* Precios */}
        <div className="bg-gray-50 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">Precios de alquiler (Media)</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-2xl font-bold text-gray-900">{district.prices.rentRangeMin.toLocaleString('es-ES')} - {district.prices.rentRangeMax.toLocaleString('es-ES')} €</div>
              <div className="text-xs text-gray-500 mt-0.5">/ mes (piso ~{avgM2}m²)</div>
              <div className="text-[10px] text-gray-400 mt-1">Media: {avgMonthlyRent.toLocaleString('es-ES')} €</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{rentPerM2.toFixed(1)} €</div>
              <div className="text-xs text-gray-500 mt-0.5">/ m² / mes</div>
            </div>
          </div>
          <div className={`mt-2 text-xs font-medium ${priceTag.color}`}>
            {priceDiff > 0 ? '▲' : '▼'} {Math.abs(priceDiff).toFixed(0)}% {priceTag.label}
            <span className="text-gray-400 font-normal"> (media Madrid {madridAvg} €/m²)</span>
          </div>
        </div>

        {/* Transporte */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">Transporte</h3>
          <div className="flex flex-wrap gap-2">
            {metroLines.map((l) => (
              <span key={l} className="px-2.5 py-1 bg-[#003399] text-white text-xs font-bold rounded-full">
                M {l}
              </span>
            ))}
            {cercaniaLines.map((l) => (
              <span key={l} className="px-2.5 py-1 bg-[#9B59B6] text-white text-xs font-bold rounded-full">
                C {l}
              </span>
            ))}
            {district.transport.bus && (
              <span className="px-2.5 py-1 bg-yellow-500 text-white text-xs font-bold rounded-full">
                🚌 Autobús
              </span>
            )}
            {district.transport.lightrail && (
              <span className="px-2.5 py-1 bg-teal-500 text-white text-xs font-bold rounded-full">
                🚋 Metro Ligero
              </span>
            )}
          </div>
        </div>

        {/* Scores */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">Características del barrio</h3>
          {Object.entries(SCORE_LABELS).map(([key, { label, icon }]) => (
            <ScoreBar
              key={key}
              score={district.scores[key as keyof typeof district.scores]}
              label={label}
              icon={icon}
            />
          ))}
        </div>

        {/* Pros y contras */}
        <div className="grid grid-cols-1 gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-600 mb-2">✅ Puntos fuertes</h3>
            <ul className="space-y-1">
              {district.pros.map((p, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">+</span>{p}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-red-500 mb-2">⚠️ Puntos débiles</h3>
            <ul className="space-y-1">
              {district.cons.map((c, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">−</span>{c}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Idealista Link */}
        {district.idealistaPath && (
          <div className="pt-2">
            <a
              href={`https://www.idealista.com/alquiler-viviendas/${district.idealistaPath}/`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center w-full py-3.5 bg-[#d3f000] hover:bg-[#c2dd00] text-gray-900 font-bold rounded-xl transition-colors shadow-sm"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Ver pisos en Idealista
            </a>
          </div>
        )}

        {/* Noticias recientes */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-3">
            📰 Noticias recientes
          </h3>
          {newsLoading && (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-3 bg-gray-200 rounded w-3/4 mb-1.5" />
                  <div className="h-2.5 bg-gray-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          )}
          {!newsLoading && news.length === 0 && (
            <div className="text-xs text-gray-400 bg-gray-50 rounded-xl px-3 py-3">
              {import.meta.env.VITE_NEWS_API_KEY
                ? 'No se encontraron noticias recientes para este distrito.'
                : <>
                    Añade tu clave de <a href="https://newsapi.org/register" target="_blank" rel="noreferrer" className="underline text-blue-500">NewsAPI.org</a> en <code className="bg-gray-100 px-1 rounded">.env.local</code> para ver noticias en tiempo real.
                  </>
              }
            </div>
          )}
          {!newsLoading && news.length > 0 && (
            <div className="space-y-3">
              {news.map((article, i) => (
                <a
                  key={i}
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <p className="text-sm font-medium text-gray-800 leading-snug line-clamp-2">
                    {article.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs text-gray-400">{article.source}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{formatNewsDate(article.publishedAt)}</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="pb-4" />
      </div>
    </div>
  )
}
