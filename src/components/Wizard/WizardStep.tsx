interface Props {
  step: number
  totalSteps: number
  title: string
  subtitle?: string
  children: React.ReactNode
  onNext: () => void
  onBack?: () => void
  nextLabel?: string
  nextDisabled?: boolean
}

export default function WizardStep({
  step, totalSteps, title, subtitle, children,
  onNext, onBack, nextLabel = 'Siguiente', nextDisabled = false,
}: Props) {
  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Progress */}
      <div className="flex gap-1.5 mb-6">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < step ? 'bg-red-500' : i === step - 1 ? 'bg-red-400' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-1">
          Paso {step} de {totalSteps}
        </p>
        <h2 className="text-xl font-bold text-gray-900 leading-snug">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">{children}</div>

      {/* Actions */}
      <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
        {onBack && (
          <button
            onClick={onBack}
            className="flex-none px-5 py-3 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            ← Atrás
          </button>
        )}
        <button
          onClick={onNext}
          disabled={nextDisabled}
          className={`flex-1 py-3 rounded-xl text-sm font-bold transition-colors ${
            nextDisabled
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          {nextLabel}
        </button>
      </div>
    </div>
  )
}
