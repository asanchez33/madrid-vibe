import https from 'https'
import csv from 'csv-parser'
import fs from 'fs'
import path from 'path'

const DATA_URL = 'https://datos.madrid.es/dataset/200076-0-padron/resource/200076-2-padron-csv/download/200076-2-padron-csv'
const DISTRICTS_FILE = path.join(process.cwd(), 'src', 'data', 'districts.ts')

interface BarrioStats {
  espanoles: number
  extranjeros: number
}

function normalizeString(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase()
}

async function fetchAndProcess() {
  console.log('Downloading CSV from Madrid Open Data...')
  const stats = new Map<string, BarrioStats>()

  return new Promise<void>((resolve, reject) => {
    const makeRequest = (url: string) => {
      https.get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          return makeRequest(res.headers.location!)
        }
        
        if (res.statusCode !== 200) {
          reject(new Error(`Failed to get '${url}' (${res.statusCode})`))
          return
        }

        res
          .pipe(csv({ separator: ';' }))
          .on('data', (data) => {
            const barrioName = data['DESC_BARRIO']?.trim()
            if (!barrioName) return

            const normName = normalizeString(barrioName)
            const espH = parseInt(data['ESPANOLESHOMBRES']) || 0
            const espM = parseInt(data['ESPANOLESMUJERES']) || 0
            const extH = parseInt(data['EXTRANJEROSHOMBRES']) || 0
            const extM = parseInt(data['EXTRANJEROSMUJERES']) || 0

            const current = stats.get(normName) || { espanoles: 0, extranjeros: 0 }
            current.espanoles += (espH + espM)
            current.extranjeros += (extH + extM)
            stats.set(normName, current)
          })
          .on('end', () => {
            console.log('CSV Processing complete. Updating code...')
            updateCode(stats)
            resolve()
          })
          .on('error', reject)
      }).on('error', reject)
    }
    
    makeRequest(DATA_URL)
  })
}

function updateCode(stats: Map<string, BarrioStats>) {
  let content = fs.readFileSync(DISTRICTS_FILE, 'utf-8')
  
  const districtRegex = /id:\s*'([^']+)'[\s\S]*?barrios:\s*\[([^\]]+)\][\s\S]*?multicultural:\s*(\d)/g
  
  content = content.replace(districtRegex, (fullMatch, id, barriosStr, currentScore) => {
    const barrios = barriosStr.split(',').map((b: string) => 
      normalizeString(b.replace(/['"\n\r\t]/g, ''))
    )
    
    let totalEsp = 0
    let totalExt = 0
    
    for (const b of barrios) {
      let statMatch = stats.get(b)
      if (!statMatch) {
         for (const [key, val] of stats.entries()) {
           if (key.includes(b) || b.includes(key)) {
             statMatch = val; break;
           }
         }
      }
      
      if (statMatch) {
        totalEsp += statMatch.espanoles
        totalExt += statMatch.extranjeros
      } else {
        console.warn(`Barrio not found in CSV: ${b}`)
      }
    }
    
    let newScore = parseInt(currentScore)
    if (totalEsp + totalExt > 0) {
      const pct = (totalExt / (totalEsp + totalExt)) * 100
      if (pct < 7) newScore = 1
      else if (pct < 12) newScore = 2
      else if (pct < 18) newScore = 3
      else if (pct < 24) newScore = 4
      else newScore = 5
      
      console.log(`[${id}] ${pct.toFixed(2)}% foreigners -> Score: ${newScore}`)
    }
    
    return fullMatch.replace(`multicultural: ${currentScore}`, `multicultural: ${newScore}`)
  })
  
  fs.writeFileSync(DISTRICTS_FILE, content)
  console.log('districts.ts updated successfully!')
}

fetchAndProcess().catch(console.error)
