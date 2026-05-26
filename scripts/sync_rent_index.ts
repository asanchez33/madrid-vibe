import fs from 'fs'
import path from 'path'

const DISTRICTS_FILE = path.join(process.cwd(), 'src', 'data', 'districts.ts')

const PRICES_JSON_FILE = path.join(process.cwd(), 'src', 'data', 'rent_prices.json')

// Read the external JSON file
const rawData = fs.readFileSync(PRICES_JSON_FILE, 'utf-8')
const GOV_RENT_INDEX: Record<string, number> = JSON.parse(rawData)

// Fallback for others
const DEFAULT_PER_M2 = 14.0

function updatePrices() {
  console.log('Calculating mathematical rents based on SERPAVI index...')
  let content = fs.readFileSync(DISTRICTS_FILE, 'utf-8')
  
  // The regex finds the prices block and extracts avgM2 to do the math.
  const districtRegex = /id:\s*'([^']+)'[\s\S]*?prices:\s*{\s*avgMonthlyRent:\s*\d+,\s*rentRangeMin:\s*\d+,\s*rentRangeMax:\s*\d+,\s*rentPerM2:\s*[\d.]+,\s*avgM2:\s*(\d+)\s*}/g
  
  content = content.replace(districtRegex, (fullMatch, id, avgM2Str) => {
    const avgM2 = parseInt(avgM2Str)
    const rentPerM2 = GOV_RENT_INDEX[id] || DEFAULT_PER_M2
    
    // Mathematical calculation of rent ranges
    const baseRent = Math.round(rentPerM2 * avgM2)
    
    // Min is typically 15% cheaper (smaller/older flat), Max is 25% more expensive (renovated/larger)
    const rentRangeMin = Math.round(baseRent * 0.85 / 50) * 50 // Rounded to nearest 50
    const rentRangeMax = Math.round(baseRent * 1.25 / 50) * 50
    const avgMonthlyRent = Math.round(baseRent / 50) * 50
    
    console.log(`[${id}] ${avgM2}m2 @ ${rentPerM2}€/m2 = ${avgMonthlyRent}€ (${rentRangeMin}€ - ${rentRangeMax}€)`)
    
    // We replace the entire prices block using string manipulation
    const newPricesBlock = `prices: { avgMonthlyRent: ${avgMonthlyRent}, rentRangeMin: ${rentRangeMin}, rentRangeMax: ${rentRangeMax}, rentPerM2: ${rentPerM2}, avgM2: ${avgM2} }`
    
    return fullMatch.replace(/prices:\s*{[^}]+}/, newPricesBlock)
  })
  
  fs.writeFileSync(DISTRICTS_FILE, content)
  console.log('districts.ts updated successfully with SERPAVI index!')
}

updatePrices()
