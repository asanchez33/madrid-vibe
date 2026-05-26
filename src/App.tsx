import { useEffect, useState } from 'react'
import MapView from './components/MapView'
import DistrictPanel from './components/DistrictPanel'
import OnboardingWizard from './components/Wizard/OnboardingWizard'
import BarrioSearch from './components/BarrioSearch'
import { DISTRICTS } from './data/districts'
import { useAppStore } from './store/useAppStore'
import { computeMatches } from './utils/matching'
import type { UserPreferences } from './types/district'

const LEGEND_ITEMS_DEFAULT = [
  { color: '#EC4899', label: 'Clase alta' },
  { color: '#8B5CF6', label: 'Clase media-alta' },
  { color: '#3B82F6', label: 'Clase media' },
  { color: '#F97316', label: 'Clase media-baja' },
  { color: '#EF4444', label: 'Clase trabajadora' },
]

const LEGEND_ITEMS_MATCH = [
  { color: '#16a34a', label: 'Alta compatibilidad (≥65%)' },
  { color: '#ca8a04', label: 'Compatibilidad media' },
  { color: '#9ca3af', label: 'Baja compatibilidad' },
]

export default function App() {
  const { selectedDistrictId, selectDistrict, matches, setMatches, preferences, setPreferences, wizardCompleted, completeWizard, resetWizard } = useAppStore()
  const [panelOpen, setPanelOpen] = useState(false)
  // Si el wizard ya fue completado (persisted), no mostrarlo al volver
  const [showWizard, setShowWizard] = useState(() => !useAppStore.getState().wizardCompleted)

  const selectedDistrict = DISTRICTS.find((d) => d.id === selectedDistrictId) ?? null

  // Calcular matches cada vez que cambian las preferencias
  useEffect(() => {
    if (preferences) {
      const newMatches = computeMatches(DISTRICTS, preferences)
      setMatches(newMatches)
    }
  }, [preferences, setMatches])

  const handleSelectDistrict = (id: string) => {
    selectDistrict(id)
    setPanelOpen(true)
  }

  const handleClosePanel = () => {
    setPanelOpen(false)
    selectDistrict(null)
  }

  const handleWizardComplete = (prefs: UserPreferences) => {
    setPreferences(prefs)
    completeWizard()
    setShowWizard(false)
  }

  const handleWizardSkip = () => {
    setShowWizard(false)
  }

  const handleResetFilters = () => {
    // Solo abre el wizard con los valores actuales pre-cargados.
    // El estado se actualiza solo cuando el usuario confirma (onComplete).
    setShowWizard(true)
  }

  const handleClearFilters = () => {
    resetWizard()
    // no abre el wizard — vuelve al mapa neutro directamente
  }

  const handleWizardCancel = () => {
    // Cierra el wizard sin tocar los filtros existentes
    setShowWizard(false)
  }

  const hasFilters = wizardCompleted && preferences !== null
  const legend = hasFilters ? LEGEND_ITEMS_MATCH : LEGEND_ITEMS_DEFAULT

  // Calcular resumen de matches para el header
  const highMatches = matches.filter((m) => m.level === 'high').length
  const medMatches = matches.filter((m) => m.level === 'medium').length

  return (
    <div className="h-full flex flex-col">
      {/* Wizard overlay */}
      {showWizard && (
        <OnboardingWizard
          onComplete={handleWizardComplete}
          onSkip={handleWizardSkip}
          onCancel={hasFilters ? handleWizardCancel : undefined}
          initialPrefs={preferences}
        />
      )}

      {/* Header */}
      <header className="flex-none h-14 bg-white border-b border-gray-200 flex items-center px-5 justify-between z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🗺️</span>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">Madrid Vibe</h1>
            <p className="text-xs text-gray-400 leading-none mt-0.5">Encuentra tu barrio ideal</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <BarrioSearch onSelectDistrict={handleSelectDistrict} />
          {hasFilters && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              <span><strong className="text-green-700">{highMatches}</strong> compatibles</span>
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              <span><strong className="text-amber-700">{medMatches}</strong> parciales</span>
            </div>
          )}
          {hasFilters ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearFilters}
                title="Volver al mapa sin filtros"
                className="bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-500 text-sm font-semibold px-3 py-2 rounded-lg transition-colors"
              >
                ✕ Limpiar
              </button>
              <button
                onClick={handleResetFilters}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                ✏️ Cambiar filtros
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowWizard(true)}
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              🎯 Personalizar búsqueda
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Mapa */}
        <div className="flex-1 relative">
          <MapView
            districts={DISTRICTS}
            selectedId={selectedDistrictId}
            matches={matches}
            onSelectDistrict={handleSelectDistrict}
          />

          {/* Leyenda */}
          <div className="absolute bottom-8 left-4 z-[1000] bg-white rounded-xl shadow-lg p-3 min-w-[180px]">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
              {hasFilters ? 'Compatibilidad' : 'Nivel socioeconómico'}
            </p>
            {legend.map(({ color, label }) => (
              <div key={label} className="flex items-center gap-2 mb-1.5">
                <div className="w-3.5 h-3.5 rounded-sm flex-none" style={{ backgroundColor: color, opacity: 0.8 }} />
                <span className="text-xs text-gray-600">{label}</span>
              </div>
            ))}
            {!hasFilters && (
              <p className="text-[10px] text-gray-400 mt-2 border-t border-gray-100 pt-2">
                Personaliza para ver compatibilidad
              </p>
            )}
            <div className="mt-2 pt-2 border-t border-gray-100 space-y-1.5">
              <div className="flex items-center gap-2">
                <svg width="18" height="6" className="flex-none"><line x1="0" y1="3" x2="18" y2="3" stroke="#ea580c" strokeWidth="2.5" strokeDasharray="5 3"/></svg>
                <span className="text-[10px] text-gray-500">M-30</span>
              </div>
              <div className="flex items-center gap-2">
                <svg width="18" height="6" className="flex-none"><line x1="0" y1="3" x2="18" y2="3" stroke="#2563eb" strokeWidth="2" strokeDasharray="3 4"/></svg>
                <span className="text-[10px] text-gray-500">M-40</span>
              </div>
            </div>
          </div>

          {/* Contador */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur-sm rounded-full px-4 py-1.5 shadow text-xs font-medium text-gray-600">
            {hasFilters
              ? `${highMatches} distritos muy compatibles con tu búsqueda`
              : '39 zonas del área metropolitana de Madrid — clic para explorar'}
          </div>
        </div>

        {/* Panel lateral */}
        <div
          className={`
            absolute right-0 top-0 h-full z-[999]
            w-full sm:w-[390px]
            bg-white shadow-2xl
            transition-transform duration-300 ease-in-out
            ${panelOpen ? 'translate-x-0' : 'translate-x-full'}
          `}
        >
          <DistrictPanel
            district={selectedDistrict}
            onClose={handleClosePanel}
            matchScore={matches.find((m) => m.districtId === selectedDistrictId)}
          />
        </div>
      </div>
    </div>
  )
}
