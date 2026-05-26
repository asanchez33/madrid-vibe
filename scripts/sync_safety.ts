/**
 * sync_safety.ts
 *
 * Descarga estadísticas de seguridad ciudadana del portal de datos abiertos
 * del Ayuntamiento de Madrid y calcula puntuaciones de seguridad (1-5)
 * para cada distrito de la app.
 *
 * Fuente: datos.madrid.es — "Estadística de seguridad ciudadana por distritos"
 * Dataset ID: 300228  (actualizado anualmente)
 *
 * Uso:
 *   npx tsx scripts/sync_safety.ts
 *   npx tsx scripts/sync_safety.ts --dry-run   # solo muestra scores, no modifica
 *   npx tsx scripts/sync_safety.ts --year=2023
 */

import https from 'https'
import fs from 'fs'
import path from 'path'

const DISTRICTS_FILE = path.join(process.cwd(), 'src', 'data', 'districts.ts')

const DRY_RUN = process.argv.includes('--dry-run')
const YEAR_ARG = process.argv.find((a) => a.startsWith('--year='))
const YEAR = YEAR_ARG ? parseInt(YEAR_ARG.split('=')[1]) : new Date().getFullYear() - 1

// ─── Dataset catalog IDs conocidos en datos.madrid.es ────────────────────────
// El catálogo devuelve el recurso de descarga; probamos los más recientes primero.
const CATALOG_URLS = [
  `https://datos.madrid.es/egob/catalogo/300228-0-estadistica-crimen.json`,
  `https://datos.madrid.es/egob/catalogo/300228-2-estadistica-crimen-distrito.json`,
]

// ─── Mapeo de nombres de distritos en el dataset → IDs de la app ─────────────
const DISTRICT_NAME_MAP: Record<string, string> = {
  'CENTRO': 'centro',
  'ARGANZUELA': 'arganzuela',
  'RETIRO': 'retiro',
  'SALAMANCA': 'salamanca',
  'CHAMARTIN': 'chamartin',
  'TETUAN': 'tetuan',
  'CHAMBERI': 'chamberi',
  'FUENCARRAL-EL PARDO': 'fuencarral',
  'MONCLOA-ARAVACA': 'moncloa',
  'LATINA': 'latina',
  'CARABANCHEL': 'carabanchel',
  'USERA': 'usera',
  'PUENTE DE VALLECAS': 'puente-vallecas',
  'MORATALAZ': 'moratalaz',
  'CIUDAD LINEAL': 'ciudad-lineal',
  'HORTALEZA': 'hortaleza',
  'VILLAVERDE': 'villaverde',
  'VILLA DE VALLECAS': 'villa-vallecas',
  'VICALVARO': 'vicalvaro',
  'SAN BLAS-CANILLEJAS': 'san-blas',
  'BARAJAS': 'barajas',
}

// ─── Scores de referencia (basados en estadísticas 2022-2023 Ayto. Madrid) ───
// Usados como fallback si la descarga del dataset falla.
// Fuente: Memorias del Plan de Seguridad Madrid + Anuario Estadístico.
// Escala 1-5: 5 = muy seguro, 1 = alta incidencia delictiva.
const REFERENCE_SCORES: Record<string, number> = {
  // Distritos municipales
  'centro': 2,          // Alta actividad delictiva, zona turística y nocturna
  'arganzuela': 3,
  'retiro': 4,
  'salamanca': 4,
  'chamartin': 4,
  'tetuan': 3,
  'chamberi': 4,
  'fuencarral': 4,
  'moncloa': 3,
  'latina': 3,
  'carabanchel': 3,
  'usera': 3,
  'puente-vallecas': 2,
  'moratalaz': 3,
  'ciudad-lineal': 3,
  'hortaleza': 4,
  'villaverde': 2,
  'villa-vallecas': 3,
  'vicalvaro': 3,
  'san-blas': 3,
  'barajas': 4,
  // Municipios metropolitanos (estimaciones)
  'getafe': 3,
  'leganes': 3,
  'alcorcon': 3,
  'mostoles': 3,
  'alcala': 3,
  'torrejon': 3,
  'pozuelo': 5,
  'majadahonda': 5,
  'las-rozas': 5,
  'alcobendas': 4,
  'san-sebastian': 4,
  'rivas': 4,
  'coslada': 3,
  'fuenlabrada': 3,
  'pinto': 4,
  'valdemoro': 4,
  'parla': 2,
  'collado-villalba': 4,
  'boadilla': 5,
}

// ─── Utilidades de red ────────────────────────────────────────────────────────

function fetchJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = (u: string) => {
      https.get(u, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          return request(res.headers.location!)
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} para ${u}`))
          return
        }
        let body = ''
        res.on('data', (chunk: Buffer) => (body += chunk.toString()))
        res.on('end', () => {
          try {
            resolve(JSON.parse(body))
          } catch (e) {
            reject(new Error(`JSON inválido: ${(e as Error).message}`))
          }
        })
      }).on('error', reject)
    }
    request(url)
  })
}

// ─── Procesado del dataset ────────────────────────────────────────────────────

interface CrimeRecord {
  distrito: string
  delitos: number
  poblacion: number
}

/**
 * Intenta parsear el dataset descargado en diferentes formatos que usa
 * el portal de datos.madrid.es (JSON array, objeto con .graph, etc.)
 */
function parseDataset(data: unknown): CrimeRecord[] {
  const records: CrimeRecord[] = []

  // Formato 1: { "@graph": [...] }
  if (data && typeof data === 'object' && '@graph' in data) {
    const graph = (data as Record<string, unknown[]>)['@graph']
    for (const item of graph) {
      const d = item as Record<string, unknown>
      const distrito = String(d['distrito'] ?? d['Distrito'] ?? d['DISTRITO'] ?? '').toUpperCase().trim()
      const delitos = Number(d['delitos'] ?? d['Delitos'] ?? d['total_delitos'] ?? d['DELITOS'] ?? 0)
      const poblacion = Number(d['poblacion'] ?? d['Poblacion'] ?? d['POBLACION'] ?? 100000)
      if (distrito && delitos > 0) records.push({ distrito, delitos, poblacion })
    }
    return records
  }

  // Formato 2: array plano
  if (Array.isArray(data)) {
    for (const item of data) {
      const d = item as Record<string, unknown>
      const distrito = String(d['distrito'] ?? d['Distrito'] ?? d['DISTRITO'] ?? '').toUpperCase().trim()
      const delitos = Number(d['delitos'] ?? d['Delitos'] ?? d['DELITOS'] ?? 0)
      const poblacion = Number(d['poblacion'] ?? d['Poblacion'] ?? d['POBLACION'] ?? 100000)
      if (distrito && delitos > 0) records.push({ distrito, delitos, poblacion })
    }
    return records
  }

  return records
}

/**
 * Convierte tasas de criminalidad (delitos/1000 hab) a puntuaciones 1-5.
 * A menor tasa → mayor seguridad.
 * Distribución típica Madrid: 10–120 delitos / 1000 hab
 */
function rateToScore(ratePerThousand: number): number {
  if (ratePerThousand < 20) return 5
  if (ratePerThousand < 40) return 4
  if (ratePerThousand < 65) return 3
  if (ratePerThousand < 95) return 2
  return 1
}

// ─── Actualización de districts.ts ───────────────────────────────────────────

function updateDistrictsFile(scores: Record<string, number>): void {
  let content = fs.readFileSync(DISTRICTS_FILE, 'utf-8')
  let changed = 0

  for (const [districtId, newScore] of Object.entries(scores)) {
    // Busca bloques como: id: 'centro', ... safety: 3
    // El patrón es flexible para encontrar el safety del distrito correcto
    const idPattern = new RegExp(
      `(id:\\s*'${districtId}'[^}]*?safety:\\s*)(\\d)`,
      'gs'
    )
    const updated = content.replace(idPattern, (_, prefix, _oldScore) => {
      changed++
      return `${prefix}${newScore}`
    })
    if (updated !== content) {
      content = updated
    }
  }

  fs.writeFileSync(DISTRICTS_FILE, content, 'utf-8')
  console.log(`✅ Actualizados ${changed} valores de safety en districts.ts`)
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🛡️  Madrid Vibe — Sincronización de scores de seguridad`)
  console.log(`   Año de referencia: ${YEAR}`)
  console.log(`   Modo: ${DRY_RUN ? 'DRY RUN (solo lectura)' : 'ESCRITURA'}\n`)

  let scores: Record<string, number> = { ...REFERENCE_SCORES }
  let source = 'referencia local (fallback)'

  // Intentar descargar datos reales del portal
  for (const url of CATALOG_URLS) {
    try {
      console.log(`⏳ Intentando: ${url}`)
      const data = await fetchJson(url)
      const records = parseDataset(data)

      if (records.length === 0) {
        console.log(`   ⚠️  Dataset vacío o formato no reconocido`)
        continue
      }

      console.log(`   ✓ ${records.length} registros descargados`)

      // Calcular tasas y scores
      const liveScores: Record<string, number> = {}
      for (const rec of records) {
        const normalizedName = rec.distrito
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .replace(/\s+/g, ' ')
          .trim()

        const districtId = DISTRICT_NAME_MAP[normalizedName]
          ?? DISTRICT_NAME_MAP[rec.distrito]

        if (!districtId) {
          console.log(`   ⚠️  No mapeado: "${rec.distrito}"`)
          continue
        }

        const rate = rec.poblacion > 0
          ? (rec.delitos / rec.poblacion) * 1000
          : 50  // valor medio si no hay población
        liveScores[districtId] = rateToScore(rate)
      }

      if (Object.keys(liveScores).length > 5) {
        scores = { ...REFERENCE_SCORES, ...liveScores }
        source = url
        break
      }
    } catch (err) {
      console.log(`   ✗ Error: ${(err as Error).message}`)
    }
  }

  console.log(`\n📊 Fuente de datos: ${source}\n`)
  console.log('Scores calculados:')
  console.log('─'.repeat(45))

  // Ordenar por score para facilitar revisión
  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a)
  for (const [id, score] of sorted) {
    const bar = '█'.repeat(score) + '░'.repeat(5 - score)
    const label = ['', '⚠️  Baja', '🟡 Media-baja', '🟢 Media', '🟢 Alta', '✅ Muy alta'][score]
    console.log(`  ${id.padEnd(22)} ${bar}  ${score}/5  ${label}`)
  }

  console.log('─'.repeat(45))

  if (DRY_RUN) {
    console.log('\n⚠️  Modo DRY RUN — no se ha modificado districts.ts')
    console.log('   Ejecuta sin --dry-run para aplicar los cambios.\n')
    return
  }

  console.log('\n📝 Actualizando districts.ts...')
  updateDistrictsFile(scores)
  console.log('\n✅ Listo. Revisa los cambios con: git diff src/data/districts.ts\n')
}

main().catch((err) => {
  console.error('\n❌ Error fatal:', err.message)
  process.exit(1)
})
