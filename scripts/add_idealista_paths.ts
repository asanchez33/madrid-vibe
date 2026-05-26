import fs from 'fs'
import path from 'path'

const DISTRICTS_FILE = path.join(process.cwd(), 'src', 'data', 'districts.ts')

const IDEALISTA_PATHS: Record<string, string> = {
  'centro-universidad': 'madrid/centro/malasana-universidad',
  'centro-embajadores': 'madrid/centro/lavapies-embajadores',
  'centro-justicia': 'madrid/centro/chueca-justicia',
  'centro-palacio': 'madrid/centro/palacio',
  'arganzuela': 'madrid/arganzuela',
  'retiro': 'madrid/retiro',
  'salamanca': 'madrid/barrio-de-salamanca',
  'chamartin': 'madrid/chamartin',
  'tetuan': 'madrid/tetuan',
  'chamberi': 'madrid/chamberi',
  'fuencarral-pilar': 'madrid/fuencarral/el-pilar',
  'fuencarral-penagrande': 'madrid/fuencarral/penagrande',
  'fuencarral-mirasierra': 'madrid/fuencarral/mirasierra',
  'fuencarral-paus': 'madrid/fuencarral/las-tablas', // Approximation for PAUs
  'fuencarral-pardo': 'madrid/fuencarral/el-pardo',
  'moncloa-arguelles': 'madrid/moncloa/arguelles',
  'moncloa-universitaria': 'madrid/moncloa/ciudad-universitaria',
  'moncloa-aravaca': 'madrid/moncloa/aravaca',
  'latina': 'madrid/latina',
  'carabanchel': 'madrid/carabanchel',
  'usera': 'madrid/usera',
  'puente-vallecas': 'madrid/puente-de-vallecas',
  'moratalaz': 'madrid/moratalaz',
  'ciudad-lineal': 'madrid/ciudad-lineal',
  'hortaleza': 'madrid/hortaleza',
  'villaverde': 'madrid/villaverde',
  'villa-vallecas': 'madrid/villa-de-vallecas',
  'vicalvaro': 'madrid/vicalvaro',
  'san-blas': 'madrid/san-blas',
  'barajas': 'madrid/barajas',
  'pozuelo-de-alarcon': 'pozuelo-de-alarcon-madrid',
  'las-rozas': 'las-rozas-de-madrid-madrid',
  'majadahonda': 'majadahonda-madrid',
  'boadilla-del-monte': 'boadilla-del-monte-madrid',
  'tres-cantos': 'tres-cantos-madrid',
  'alcobendas': 'alcobendas-madrid',
  'san-sebastian-de-los-reyes': 'san-sebastian-de-los-reyes-madrid',
  'alcala-de-henares': 'alcala-de-henares-madrid',
  'torrejon-de-ardoz': 'torrejon-de-ardoz-madrid',
  'rivas-vaciamadrid': 'rivas-vaciamadrid-madrid',
  'getafe': 'getafe-madrid',
  'leganes': 'leganes-madrid',
  'alcorcon': 'alcorcon-madrid',
  'mostoles': 'mostoles-madrid',
  'fuenlabrada': 'fuenlabrada-madrid',
  'parla': 'parla-madrid',
  'collado-villalba': 'collado-villalba-madrid',
  'torrelodones': 'torrelodones-madrid'
}

function updateIdealistaPaths() {
  console.log('Injecting idealistaPaths into districts.ts...')
  let content = fs.readFileSync(DISTRICTS_FILE, 'utf-8')
  
  // We need to inject `idealistaPath: '...'` just before the closing brace of the district object.
  // A safe way is to find `cons: [...]` and append it.
  
  const blockRegex = /(cons:\s*\[[\s\S]*?\])(?=\s*},|\s*})/g
  
  // To avoid duplicate injections, we'll iterate through by matching IDs.
  const idRegex = /id:\s*'([^']+)'/g
  
  // Let's split by district blocks
  const blocks = content.split(/(?=\s*id:\s*'[a-z0-9-]+')/)
  
  const newBlocks = blocks.map(block => {
    const idMatch = block.match(/id:\s*'([^']+)'/)
    if (!idMatch) return block
    
    const id = idMatch[1]
    const idealistaPath = IDEALISTA_PATHS[id]
    
    if (idealistaPath) {
      // Check if it already has idealistaPath
      if (block.includes('idealistaPath:')) {
        // Replace existing
        return block.replace(/idealistaPath:\s*'[^']+'/, `idealistaPath: '${idealistaPath}'`)
      } else {
        // Append after cons
        return block.replace(/(cons:\s*\[[\s\S]*?\])(?=\s*)/, `$1,\n    idealistaPath: '${idealistaPath}'`)
      }
    }
    return block
  })
  
  fs.writeFileSync(DISTRICTS_FILE, newBlocks.join(''))
  console.log('idealistaPaths successfully injected!')
}

updateIdealistaPaths()
