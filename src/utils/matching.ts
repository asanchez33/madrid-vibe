import type { District, UserPreferences, DistrictMatch } from '../types/district'

export function computeMatches(districts: District[], prefs: UserPreferences): DistrictMatch[] {
  return districts.map((d) => {
    // ── DEALBREAKERS ──────────────────────────────────────────────────────────
    // Condiciones que eliminan la zona directamente antes de calcular score.

    // 1. Presupuesto fuera de rango: el usuario no puede permitirse ni el piso
    //    más barato de esta zona.
    if (prefs.budget.max < d.prices.rentRangeMin) {
      return { districtId: d.id, score: 0, level: 'low' }
    }

    // 2. Transporte: si el usuario va solo en transporte público y la zona tiene
    //    conectividad insuficiente (score < 3), es incompatible.
    const needsPublicTransport =
      !prefs.usesCar &&
      (prefs.needsMetro || prefs.needsCercanias || prefs.needsBus || prefs.needsLightrail)
    if (needsPublicTransport && d.scores.transport < 3) {
      return { districtId: d.id, score: 0, level: 'low' }
    }

    // 3. Seguridad esencial: si el usuario pone seguridad como esencial (5) y
    //    la zona tiene seguridad muy baja (1), es descartada.
    if (prefs.safetyImportance === 5 && d.scores.safety === 1) {
      return { districtId: d.id, score: 0, level: 'low' }
    }
    // ─────────────────────────────────────────────────────────────────────────

    let score = 0
    let maxScore = 0

    // Convertidor de importancia a pesos exponenciales
    const getWeight = (importance: number) => {
      if (importance === 1) return 0    // No importa -> 0 pts
      if (importance === 2) return 5    // Poco -> 5 pts
      if (importance === 3) return 10   // Normal -> 10 pts
      if (importance === 4) return 20   // Importante -> 20 pts
      if (importance === 5) return 35   // Esencial -> 35 pts
      return 0
    }

    // 1. Presupuesto (peso base 100 pts - altísima prioridad)
    maxScore += 100
    const { rentRangeMin, rentRangeMax, avgMonthlyRent } = d.prices
    // El dealbreaker de presupuesto ya retornó arriba si max < rentRangeMin
    if (prefs.budget.max >= rentRangeMax && prefs.budget.min <= rentRangeMin) {
      score += 100  // Presupuesto cubre todo el rango
    } else if (prefs.budget.max >= avgMonthlyRent) {
      score += 75   // Presupuesto cubre la media
    } else {
      score += 40   // Presupuesto cubre la parte baja del rango
    }

    // 1.b. Tamaño del piso (peso 15 pts, penalización por m2 faltante)
    maxScore += 15
    if (d.prices.avgM2 >= prefs.minM2) {
      score += 15
    } else {
      const m2Diff = prefs.minM2 - d.prices.avgM2
      score += Math.max(0, 15 - m2Diff) // Pierde 1 pto por cada m2 de diferencia
    }

    // 2. Densidad de comercio (peso 20 pts, penalización fuerte por desviación)
    maxScore += 20
    const commerceDiff = Math.abs(d.scores.commerceDensity - prefs.commerceDensity)
    score += Math.max(0, 20 - commerceDiff * 8) // Resta 8 pts por cada punto de desvío

    // 3. Transporte (peso base 20 pts + hasta 30 pts de bonus por líneas específicas)
    // Si el usuario va en coche, el transporte público no puntúa ni penaliza.
    maxScore += 20
    if (prefs.usesCar) {
      // Usuario en coche: transporte público irrelevante, recibe puntos completos
      score += 20
    } else {
      if (prefs.needsMetro) {
        if (d.transport.metro.length > 0) score += 8
      } else {
        score += 8
      }

      if (prefs.needsCercanias) {
        if (d.transport.cercanias.length > 0) score += 8
      } else {
        score += 8
      }

      if (prefs.needsBus) {
        if (d.transport.bus) score += 2
      } else {
        score += 2
      }

      if (prefs.needsLightrail) {
        if (d.transport.lightrail) score += 2
      } else {
        score += 2
      }
    }

    // Bonus por líneas específicas
    let linesBonus = 0
    let maxLinesBonus = 0
    
    if (prefs.metroLines.length > 0) {
      maxLinesBonus += 15
      const hasAnyMetroLine = prefs.metroLines.some(l => d.transport.metro.includes(l))
      if (hasAnyMetroLine) linesBonus += 15
    }
    
    if (prefs.cercaniasLines.length > 0) {
      maxLinesBonus += 15
      const hasAnyCercaniasLine = prefs.cercaniasLines.some(l => d.transport.cercanias.includes(l))
      if (hasAnyCercaniasLine) linesBonus += 15
    }
    
    maxScore += maxLinesBonus
    score += linesBonus

    // 4. Categorías con importancia seleccionable
    const categories = [
      { val: d.scores.schools, imp: prefs.schoolsImportance },
      { val: d.scores.parks, imp: prefs.parksImportance },
      { val: d.scores.safety, imp: prefs.safetyImportance },
      { val: d.scores.parking, imp: prefs.parkingImportance },
    ]

    categories.forEach(({ val, imp }) => {
      const weight = getWeight(imp)
      maxScore += weight
      score += (val / 5) * weight
    })

    // 5. Diversidad cultural (peso 20 pts, penalización fuerte por desviación)
    maxScore += 20
    const multiculturalDiff = Math.abs(d.scores.multicultural - prefs.multiculturalDesired)
    score += Math.max(0, 20 - multiculturalDiff * 7) // Resta 7 pts por cada punto de desvío

    const pct = maxScore > 0 ? (score / maxScore) * 100 : 0
    
    // Umbrales de compatibilidad ajustados
    const level: DistrictMatch['level'] = pct >= 75 ? 'high' : pct >= 50 ? 'medium' : 'low'

    return { districtId: d.id, score: Math.round(pct), level }
  })
}
