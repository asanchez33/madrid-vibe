export type SocialClass = 'baja' | 'media-baja' | 'media' | 'media-alta' | 'alta'

export interface DistrictScores {
  commerceDensity: number  // 1-5: densidad de comercios y restaurantes
  transport: number        // 1-5: conectividad en transporte público
  parking: number          // 1-5: disponibilidad de aparcamiento
  schools: number          // 1-5: densidad de colegios y centros educativos
  multicultural: number    // 1-5: diversidad cultural y presencia migrante
  carTraffic: number       // 1-5: densidad de tráfico de coches
  parks: number            // 1-5: acceso a parques y zonas verdes
  safety: number           // 1-5: percepción de seguridad ciudadana
}

export interface DistrictPrices {
  avgMonthlyRent: number   // € / mes — valor central / mediana del mercado
  rentRangeMin: number     // € / mes — límite inferior del rango típico (~percentil 25)
  rentRangeMax: number     // € / mes — límite superior del rango típico (~percentil 75)
  rentPerM2: number        // € / m² / mes
  avgM2: number            // tamaño medio del piso en el distrito
}

export interface DistrictTransport {
  metro: string[]          // líneas de metro
  cercanias: string[]      // líneas de cercanías
  bus: boolean             // buena cobertura de autobús urbano
  lightrail: boolean       // metro ligero (ML1, ML2, ML3)
}

export interface DistrictStreetView {
  lat: number
  lng: number
  heading?: number   // 0-360: dirección de cámara (0=norte, 90=este, 180=sur, 270=oeste)
  pitch?: number     // -90 a 90: ángulo vertical (0 = horizontal)
  fov?: number       // 10-120: campo visual (por defecto 90)
}

export interface District {
  id: string
  name: string
  geojsonName: string      // nombre exacto en el GeoJSON para hacer match
  vibe: string             // tagline corto del barrio
  description: string
  socialClass: SocialClass
  barrios: string[]        // barrios incluidos dentro del distrito
  scores: DistrictScores
  transport: DistrictTransport
  prices: DistrictPrices
  pros: string[]
  cons: string[]
  idealistaPath?: string
  streetView?: DistrictStreetView
}

export interface UserPreferences {
  budget: { min: number; max: number }
  minM2: number                   // Tamaño mínimo deseado en m²
  commerceDensity: number         // 1-5: nivel deseado de comercio
  needsMetro: boolean
  metroLines: string[]            // Líneas de metro específicas
  needsCercanias: boolean
  cercaniasLines: string[]        // Líneas de cercanías específicas
  needsBus: boolean
  needsLightrail: boolean
  usesCar: boolean                // principalmente se desplaza en coche
  parkingImportance: number       // 1-5
  schoolsImportance: number       // 1-5
  parksImportance: number         // 1-5
  safetyImportance: number        // 1-5
  multiculturalDesired: number    // 1-5: preferencia por diversidad
}

export interface DistrictMatch {
  districtId: string
  score: number            // 0-100
  level: 'high' | 'medium' | 'low'
}
