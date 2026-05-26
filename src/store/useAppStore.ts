import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserPreferences, DistrictMatch } from '../types/district'

interface AppState {
  selectedDistrictId: string | null
  preferences: UserPreferences | null
  wizardCompleted: boolean
  matches: DistrictMatch[]

  selectDistrict: (id: string | null) => void
  setPreferences: (prefs: UserPreferences) => void
  setMatches: (matches: DistrictMatch[]) => void
  completeWizard: () => void
  resetWizard: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedDistrictId: null,
      preferences: null,
      wizardCompleted: false,
      matches: [],

      selectDistrict: (id) => set({ selectedDistrictId: id }),
      setPreferences: (prefs) => set({ preferences: prefs }),
      setMatches: (matches) => set({ matches }),
      completeWizard: () => set({ wizardCompleted: true }),
      resetWizard: () => set({ wizardCompleted: false, preferences: null, matches: [] }),
    }),
    {
      name: 'madrid-vibe-filters',
      // Solo persistir las preferencias y si el wizard fue completado.
      // matches se recomputan al montar. selectedDistrictId es efímero.
      partialize: (state) => ({
        preferences: state.preferences,
        wizardCompleted: state.wizardCompleted,
      }),
    }
  )
)
