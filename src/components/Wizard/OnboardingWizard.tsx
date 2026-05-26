import { useState } from 'react'
import WizardStep from './WizardStep'
import type { UserPreferences } from '../../types/district'

interface Props {
  onComplete: (prefs: UserPreferences) => void
  onSkip: () => void
  onCancel?: () => void                  // cerrar sin perder filtros existentes
  initialPrefs?: UserPreferences | null  // pre-cargar valores si ya hay filtros
}

const TOTAL_STEPS = 5

// Imágenes de Unsplash representativas de cada nivel de comercio
const COMMERCE_OPTIONS = [
  {
    level: 5,
    label: 'Mucho movimiento',
    desc: 'Calles llenas de tiendas, bares y restaurantes a cada paso. Siempre hay algo abierto.',
    // Calle Gran Vía Madrid style — muy comercial
    img: 'https://images.unsplash.com/photo-1519817914152-22d216bb9170?w=400&h=260&fit=crop&auto=format',
    emoji: '🏪🏪🏪',
  },
  {
    level: 3,
    label: 'Equilibrado',
    desc: 'Buena oferta de comercios y restaurantes, sin la densidad agobiante del centro.',
    // Barrio residencial con comercios
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=260&fit=crop&auto=format',
    emoji: '🏪🏪',
  },
  {
    level: 1,
    label: 'Tranquilo y residencial',
    desc: 'Pocos comercios, ambiente muy silencioso. Lo esencial cerca y nada más.',
    // Calle residencial tranquila
    img: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=400&h=260&fit=crop&auto=format',
    emoji: '🏘️',
  },
]

const TRANSPORT_OPTIONS = [
  { id: 'metro', label: 'Metro', icon: '🚇', desc: 'Línea de metro a pie' },
  { id: 'cercanias', label: 'Cercanías', icon: '🚆', desc: 'Tren de cercanías' },
  { id: 'bus', label: 'Autobús', icon: '🚌', desc: 'Red de autobús urbano' },
  { id: 'lightrail', label: 'Metro Ligero', icon: '🚋', desc: 'Conexión por ML' },
  { id: 'car', label: 'Voy en coche', icon: '🚗', desc: 'Principalmente coche' },
]

const IMPORTANCE_LABELS = ['No importa', 'Poco', 'Normal', 'Importante', 'Esencial']

function ImportanceSlider({
  label, icon, value, onChange,
}: {
  label: string; icon: string; value: number; onChange: (v: number) => void
}) {
  return (
    <div className="mb-5">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
          <span className="text-base">{icon}</span>{label}
        </span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
          value >= 4 ? 'bg-red-100 text-red-700' :
          value >= 3 ? 'bg-amber-100 text-amber-700' :
          'bg-gray-100 text-gray-500'
        }`}>
          {IMPORTANCE_LABELS[value - 1]}
        </span>
      </div>
      <input
        type="range" min={1} max={5} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-red-600 h-2 cursor-pointer"
      />
      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
        <span>No importa</span><span>Esencial</span>
      </div>
    </div>
  )
}

export default function OnboardingWizard({ onComplete, onSkip, onCancel, initialPrefs }: Props) {
  const [step, setStep] = useState(1)

  // Estado de preferencias — se pre-cargan desde initialPrefs si existen
  const [budgetMin, setBudgetMin] = useState(initialPrefs?.budget.min ?? 600)
  const [budgetMax, setBudgetMax] = useState(initialPrefs?.budget.max ?? 1500)
  const [minM2, setMinM2] = useState(initialPrefs?.minM2 ?? 50)
  const [commerceLevel, setCommerceLevel] = useState<number | null>(initialPrefs?.commerceDensity ?? null)
  const [transport, setTransport] = useState<string[]>(() => {
    if (!initialPrefs) return ['metro']
    const t: string[] = []
    if (initialPrefs.needsMetro) t.push('metro')
    if (initialPrefs.needsCercanias) t.push('cercanias')
    if (initialPrefs.needsBus) t.push('bus')
    if (initialPrefs.needsLightrail) t.push('lightrail')
    if (initialPrefs.usesCar) t.push('car')
    return t.length > 0 ? t : ['metro']
  })
  const [metroLines, setMetroLines] = useState<string[]>(initialPrefs?.metroLines ?? [])
  const [cercaniasLines, setCercaniasLines] = useState<string[]>(initialPrefs?.cercaniasLines ?? [])
  const [schools, setSchools] = useState(initialPrefs?.schoolsImportance ?? 3)
  const [parks, setParks] = useState(initialPrefs?.parksImportance ?? 3)
  const [safety, setSafety] = useState(initialPrefs?.safetyImportance ?? 4)
  const [multicultural, setMulticultural] = useState(initialPrefs?.multiculturalDesired ?? 3)
  const [parkingImportance, setParkingImportance] = useState(initialPrefs?.parkingImportance ?? 2)

  const toggleTransport = (id: string) => {
    setTransport((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }

  const handleComplete = () => {
    onComplete({
      budget: { min: budgetMin, max: budgetMax },
      minM2,
      commerceDensity: commerceLevel ?? 3,
      needsMetro: transport.includes('metro'),
      metroLines,
      needsCercanias: transport.includes('cercanias'),
      cercaniasLines,
      needsBus: transport.includes('bus'),
      needsLightrail: transport.includes('lightrail'),
      usesCar: transport.includes('car'),
      parkingImportance,
      schoolsImportance: schools,
      parksImportance: parks,
      safetyImportance: safety,
      multiculturalDesired: multicultural,
    })
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col p-6 relative">
        {/* Cerrar / Saltar */}
        {onCancel ? (
          <button
            onClick={onCancel}
            title="Cancelar — mantener filtros actuales"
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition-all text-lg leading-none"
          >
            ✕
          </button>
        ) : (
          <button
            onClick={onSkip}
            className="absolute top-10 right-4 text-sm font-medium px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-800 rounded-full transition-all"
          >
            Explorar sin filtros →
          </button>
        )}

        {/* PASO 1 — Presupuesto */}
        {step === 1 && (
          <WizardStep
            step={1} totalSteps={TOTAL_STEPS}
            title="¿Cuánto quieres pagar de alquiler?"
            subtitle="Alquiler mensual aproximado para un piso de ~70m²"
            onNext={() => setStep(2)}
          >
            <div className="space-y-6">
              <div className="bg-red-50 rounded-xl p-5 text-center">
                <div className="text-3xl font-bold text-red-600">
                  {budgetMin.toLocaleString('es-ES')} € — {budgetMax.toLocaleString('es-ES')} €
                </div>
                <div className="text-sm text-gray-500 mt-1">por mes</div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Mínimo: {budgetMin.toLocaleString('es-ES')} €
                </label>
                <input
                  type="range" min={400} max={3000} step={50} value={budgetMin}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setBudgetMin(v)
                    if (v >= budgetMax) setBudgetMax(v + 200)
                  }}
                  className="w-full accent-red-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>400 €</span><span>3.000 €</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Máximo: {budgetMax.toLocaleString('es-ES')} €
                </label>
                <input
                  type="range" min={400} max={4000} step={50} value={budgetMax}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setBudgetMax(v)
                    if (v <= budgetMin) setBudgetMin(v - 200)
                  }}
                  className="w-full accent-red-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>400 €</span><span>4.000 €+</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Económico', min: 600, max: 900 },
                  { label: 'Medio', min: 900, max: 1400 },
                  { label: 'Sin límite', min: 1400, max: 3500 },
                ].map(({ label, min, max }) => (
                  <button
                    key={label}
                    onClick={() => { setBudgetMin(min); setBudgetMax(max) }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                      budgetMin === min && budgetMax === max
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Tamaño mínimo de la vivienda
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Estudio / Pequeño', val: 50, desc: '~50m²' },
                    { label: 'Piso Estándar', val: 70, desc: '~70m²' },
                    { label: 'Familiar / Grande', val: 90, desc: '90m²+' },
                  ].map(({ label, val, desc }) => (
                    <button
                      key={label}
                      onClick={() => setMinM2(val)}
                      className={`py-2 px-1 rounded-lg text-xs transition-colors flex flex-col items-center justify-center gap-1 border-2 ${
                        minM2 === val
                          ? 'border-red-500 bg-red-50 text-red-700 font-bold'
                          : 'border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <span>{label}</span>
                      <span className="text-[10px] font-normal opacity-70">{desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </WizardStep>
        )}

        {/* PASO 2 — Densidad de comercio (con imágenes) */}
        {step === 2 && (
          <WizardStep
            step={2} totalSteps={TOTAL_STEPS}
            title="¿Cómo quieres que sea tu calle?"
            subtitle="Elige el ambiente comercial que buscas en tu barrio"
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
            nextDisabled={commerceLevel === null}
          >
            <div className="space-y-3">
              {COMMERCE_OPTIONS.map((opt) => (
                <button
                  key={opt.level}
                  onClick={() => setCommerceLevel(opt.level)}
                  className={`w-full text-left rounded-xl overflow-hidden border-2 transition-all ${
                    commerceLevel === opt.level
                      ? 'border-red-500 shadow-md scale-[1.01]'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="relative h-28 overflow-hidden">
                    <img
                      src={opt.img}
                      alt={opt.label}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback si la imagen no carga
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 left-3 flex items-center gap-2">
                      <span className="text-lg">{opt.emoji}</span>
                      <span className="text-white font-bold text-sm drop-shadow">{opt.label}</span>
                    </div>
                    {commerceLevel === opt.level && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✓</span>
                      </div>
                    )}
                  </div>
                  <div className="px-3 py-2 bg-white">
                    <p className="text-xs text-gray-500">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </WizardStep>
        )}

        {/* PASO 3 — Transporte */}
        {step === 3 && (
          <WizardStep
            step={3} totalSteps={TOTAL_STEPS}
            title="¿Qué transporte necesitas?"
            subtitle="Selecciona todos los que uses o necesites tener cerca"
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          >
            <div className="grid grid-cols-2 gap-3">
              {TRANSPORT_OPTIONS.map((opt) => {
                const selected = transport.includes(opt.id)
                return (
                  <button
                    key={opt.id}
                    onClick={() => toggleTransport(opt.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selected
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="text-2xl mb-2">{opt.icon}</div>
                    <div className={`text-sm font-bold ${selected ? 'text-red-700' : 'text-gray-800'}`}>
                      {opt.label}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                    {selected && (
                      <div className="mt-2 text-xs font-semibold text-red-600">✓ Seleccionado</div>
                    )}
                  </button>
                )
              })}
            </div>

            {transport.includes('metro') && (
              <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
                <label className="text-xs font-bold text-blue-800 mb-2 block">
                  ¿Necesitas alguna línea de Metro en concreto? (Opcional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12'].map(l => (
                    <button
                      key={l}
                      onClick={() => setMetroLines(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l])}
                      className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${
                        metroLines.includes(l) ? 'bg-blue-600 text-white' : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-100'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {transport.includes('cercanias') && (
              <div className="mt-2 p-3 bg-purple-50 rounded-xl border border-purple-100">
                <label className="text-xs font-bold text-purple-800 mb-2 block">
                  ¿Línea de Cercanías específica? (Opcional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['C1','C2','C3','C4','C4a','C5','C7','C8','C10'].map(l => (
                    <button
                      key={l}
                      onClick={() => setCercaniasLines(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l])}
                      className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${
                        cercaniasLines.includes(l) ? 'bg-purple-600 text-white' : 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-100'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {transport.length === 0 && (
              <p className="text-xs text-amber-600 mt-3 bg-amber-50 px-3 py-2 rounded-lg">
                💡 Selecciona al menos una opción para filtrar mejor los distritos
              </p>
            )}
          </WizardStep>
        )}

        {/* PASO 4 — Prioridades */}
        {step === 4 && (
          <WizardStep
            step={4} totalSteps={TOTAL_STEPS}
            title="¿Qué más importa en tu barrio?"
            subtitle="Ajusta la importancia de cada característica"
            onNext={() => setStep(5)}
            onBack={() => setStep(3)}
          >
            <div className="space-y-1">
              <ImportanceSlider label="Colegios y educación" icon="🏫" value={schools} onChange={setSchools} />
              <ImportanceSlider label="Parques y zonas verdes" icon="🌳" value={parks} onChange={setParks} />
              <ImportanceSlider label="Seguridad" icon="🛡️" value={safety} onChange={setSafety} />
              <ImportanceSlider label="Diversidad cultural" icon="🌍" value={multicultural} onChange={setMulticultural} />
              <ImportanceSlider label="Aparcamiento" icon="🚗" value={parkingImportance} onChange={setParkingImportance} />
            </div>
          </WizardStep>
        )}

        {/* PASO 5 — Resumen y confirmar */}
        {step === 5 && (
          <WizardStep
            step={5} totalSteps={TOTAL_STEPS}
            title="¡Todo listo!"
            subtitle="Así es como hemos entendido lo que buscas"
            onNext={handleComplete}
            onBack={() => setStep(4)}
            nextLabel="Ver mi mapa personalizado 🗺️"
          >
            <div className="space-y-3">
              <SummaryRow icon="📐" label="Tamaño" value={`≥ ${minM2} m²`} />
              <SummaryRow icon="💰" label="Presupuesto" value={`${budgetMin.toLocaleString('es-ES')} – ${budgetMax.toLocaleString('es-ES')} €/mes`} />
              <SummaryRow
                icon="🏪"
                label="Ambiente del barrio"
                value={COMMERCE_OPTIONS.find((o) => o.level === commerceLevel)?.label ?? 'No seleccionado'}
              />
              <SummaryRow
                icon="🚇"
                label="Transporte"
                value={transport.map((t) => TRANSPORT_OPTIONS.find((o) => o.id === t)?.label).filter(Boolean).join(', ') || 'Sin preferencia'}
              />
              <SummaryRow icon="🏫" label="Colegios" value={IMPORTANCE_LABELS[schools - 1]} />
              <SummaryRow icon="🌳" label="Parques" value={IMPORTANCE_LABELS[parks - 1]} />
              <SummaryRow icon="🛡️" label="Seguridad" value={IMPORTANCE_LABELS[safety - 1]} />
              <SummaryRow icon="🌍" label="Diversidad" value={IMPORTANCE_LABELS[multicultural - 1]} />
              <SummaryRow icon="🚗" label="Aparcamiento" value={IMPORTANCE_LABELS[parkingImportance - 1]} />

              <div className="mt-4 bg-red-50 rounded-xl p-3 text-xs text-red-700 font-medium">
                🎯 Los distritos compatibles se destacarán en verde. Puedes ajustar los filtros en cualquier momento.
              </div>
            </div>
          </WizardStep>
        )}
      </div>
    </div>
  )
}

function SummaryRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-lg flex-none">{icon}</span>
      <span className="text-sm text-gray-500 flex-1">{label}</span>
      <span className="text-sm font-semibold text-gray-800 text-right">{value}</span>
    </div>
  )
}
