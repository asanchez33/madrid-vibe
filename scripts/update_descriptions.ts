import fs from 'fs'
import path from 'path'

const DISTRICTS_FILE = path.join(process.cwd(), 'src', 'data', 'districts.ts')

const NEW_TEXTS: Record<string, { vibe: string, description: string }> = {
  'centro-universidad': {
    vibe: 'Joven, vibrante y marcado por las últimas tendencias',
    description: 'Barrio céntrico de innegable atractivo juvenil y cultural. Goza de una ubicación insuperable y una oferta de ocio nocturno única. Sin embargo, sufre una gentrificación que se traduce en precios desproporcionados, ruidos nocturnos constantes y escasez de viviendas grandes aptas para un perfil familiar.'
  },
  'centro-embajadores': {
    vibe: 'Multiculturalidad y vida castiza en constante efervescencia',
    description: 'Zona de gran diversidad cultural y clase media-baja. Atrae por su ambiente alternativo, rica gastronomía internacional y excelente ubicación. Como contrapartida, padece problemas puntuales de seguridad percibida, áreas ruidosas y un parque de viviendas antiguo que acusa la falta de reformas.'
  },
  'centro-justicia': {
    vibe: 'Elegancia cosmopolita y ambiente tolerante',
    description: 'El barrio premium y chic dentro del centro. Destaca por su arquitectura señorial, calles seguras, ambiente tolerante (Chueca) y un comercio boutique inmejorable. Su debilidad principal es el precio sumamente exclusivo de la vivienda, así como la saturación de tráfico peatonal en fines de semana.'
  },
  'centro-palacio': {
    vibe: 'El Madrid de los Austrias, histórico y monumental',
    description: 'El corazón monumental y turístico de la ciudad (clase media-alta). Ofrece el privilegio de vivir rodeado de palacios, plazas históricas y belleza arquitectónica. Por otro lado, la saturación turística dificulta el día a día, restando comercios de proximidad y masificando las calles peatonales.'
  },
  'arganzuela': {
    vibe: 'Equilibrio perfecto entre tranquilidad y cercanía al centro',
    description: 'Distrito de clase media en auge gracias al parque Madrid Río. Combina la tranquilidad residencial y excelentes zonas verdes con una conexión inmejorable al centro. Su éxito, sin embargo, ha disparado enormemente los precios de alquiler, y algunas zonas interiores aún carecen de vida de barrio activa.'
  },
  'retiro': {
    vibe: 'Elegancia residencial frente al pulmón verde de Madrid',
    description: 'Bastión residencial de la clase alta tradicional. Destaca por la suprema calidad de vida, seguridad envidiable y el acceso inmediato al Parque del Retiro. En contraste, ofrece nula vida nocturna, un perfil poblacional muy envejecido y unos precios de vivienda prohibitivos para la mayoría.'
  },
  'salamanca': {
    vibe: 'Lujo, exclusividad y las mejores firmas de Madrid',
    description: 'El epicentro de la riqueza y la clase alta tradicional en Madrid. Ofrece un urbanismo impecable, altísima seguridad, calles arboladas y la mejor oferta comercial de lujo. En el lado negativo, sus precios son totalmente excluyentes y presenta una nula diversidad socioeconómica en sus calles.'
  },
  'chamartin': {
    vibe: 'Poder corporativo y tranquilidad residencial en el norte',
    description: 'Distrito que fusiona el corazón financiero (Azca) con zonas residenciales de clase alta. Ofrece excelentes comunicaciones, alta seguridad e infraestructuras de primer nivel. Su principal debilidad es el ambiente excesivamente corporativo, quedando muy despoblado y silencioso tras el horario de oficina.'
  },
  'tetuan': {
    vibe: 'Fuerte contraste entre rascacielos y vida obrera',
    description: 'Distrito de enormes contrastes: lujo en los límites con la Castellana y alta densidad inmigrante/obrera en su interior. Cuenta con una vitalidad comercial excelente y precios aún asequibles cerca del centro. Sin embargo, sufre de un urbanismo estrecho, escasez de parques y zonas con ruidos y problemas de convivencia.'
  },
  'chamberi': {
    vibe: 'El casticismo madrileño elevado al lujo residencial',
    description: 'Barrio histórico absorbido por la clase alta. Destaca por su urbanismo majestuoso, seguridad, y una inmensa oferta gastronómica de vanguardia. La cara B es la pérdida agresiva del comercio de barrio tradicional, precios muy inflados y una notable falta de zonas verdes abiertas.'
  },
  'fuencarral-pilar': {
    vibe: 'Vitalidad comercial y densidad urbana de los 70',
    description: 'Barrio obrero y de clase media fuertemente consolidado. Brilla por su inagotable vida de barrio, excelentes conexiones de metro y la cercanía a La Vaguada. No obstante, padece de un urbanismo hiperdenso, un parque de viviendas antiguo y una incapacidad crónica para encontrar aparcamiento.'
  },
  'fuencarral-penagrande': {
    vibe: 'Tranquilidad residencial y abundancia de parques',
    description: 'Zona residencial que sirve de transición de clase media-alta. Ofrece amplias urbanizaciones con piscinas, abundantes zonas verdes y gran tranquilidad familiar. Sus puntos flacos son la menor oferta de ocio a pie y una creciente dependencia del coche para ciertas gestiones.'
  },
  'fuencarral-mirasierra': {
    vibe: 'Exclusividad unifamiliar y total privacidad',
    description: 'Zona de chalets y grandes parcelas diseñada para rentas altas. Destaca por su absoluta tranquilidad, privacidad, seguridad y cercanía a colegios de élite. La contrapartida es su urbanismo hostil al peatón: no hay apenas comercio de acera y el uso del coche es obligatorio para el día a día.'
  },
  'fuencarral-paus': {
    vibe: 'Nuevos desarrollos familiares de perfil corporativo',
    description: 'Zonas de expansión (Las Tablas/Montecarmelo) dominadas por familias de clase media-alta. Ofrecen grandes avenidas, viviendas modernas con zonas comunes y parques infantiles. Su gran debilidad es la frialdad de sus calles, la escasez de pequeño comercio y embotellamientos masivos en hora punta.'
  },
  'fuencarral-pardo': {
    vibe: 'Un pueblo histórico sumergido en el bosque',
    description: 'Enclave único de clase media rodeado por kilómetros de monte protegido. Insuperable en cuanto a calidad de aire, naturaleza y tranquilidad. Sin embargo, sufre un aislamiento drástico, transporte público limitado (solo bus) y una oferta de vivienda nueva totalmente inexistente.'
  },
  'moncloa-arguelles': {
    vibe: 'Señorial, arbolado y lleno de energía universitaria',
    description: 'Barrio de clase media-alta muy demandado. Fusiona la elegancia de sus amplias calles comerciales (Princesa) con la vitalidad de la cercana universidad. En el lado negativo, padece fuerte contaminación acústica por el tráfico, escasez de aparcamiento y precios tensionados por la demanda estudiantil.'
  },
  'moncloa-universitaria': {
    vibe: 'El pulmón académico e institucional de Madrid',
    description: 'Área funcional dedicada al campus universitario y hospitales. Sus vastos espacios abiertos y zonas deportivas son inmejorables para el estudiante. Al ser una zona no residencial, carece completamente de comercio barrial y resulta excesivamente solitaria y desconectada fuera de horarios lectivos.'
  },
  'moncloa-aravaca': {
    vibe: 'Aislamiento de lujo en la frontera de Madrid',
    description: 'Bastión de extrema riqueza separado de la ciudad por la Casa de Campo. Destaca por sus mansiones, inmensas zonas verdes y altísima exclusividad. Por contra, adolece de nula integración urbana, sin transporte público útil (coche obligatorio) e inexistencia de espacios peatonales comunitarios.'
  },
  'latina': {
    vibe: 'Barrios periféricos de arraigo obrero e identidad',
    description: 'Distrito popular de clase media-baja. Conserva un ambiente de barrio genuino, vecindarios solidarios y unos alquileres relativamente contenidos. Sin embargo, acusa la falta de inversión histórica, un urbanismo densificado de los años 70 y cierta saturación en su transporte de superficie.'
  },
  'carabanchel': {
    vibe: 'Ebullición cultural y máxima densidad en el sur',
    description: 'El distrito más poblado de Madrid, de fuerte tradición obrera. Actualmente vive un renacer cultural atrayendo a artistas jóvenes por sus precios. No obstante, lidia con una densidad poblacional extrema, algunas zonas envejecidas y presiones incipientes de gentrificación en su frontera con el río.'
  },
  'usera': {
    vibe: 'El dinámico Chinatown madrileño',
    description: 'Barrio de clase baja y media-baja, famoso por albergar la mayor comunidad asiática de Madrid. Goza de una riquísima oferta gastronómica, precios económicos y vitalidad constante. Sus debilidades son el urbanismo anticuado, problemas de limpieza en algunas vías y un parque de pisos muy pequeño.'
  },
  'puente-vallecas': {
    vibe: 'Fuerte identidad de barrio, resistencia y economía',
    description: 'Distrito de innegable identidad obrera y clase baja. Destaca por su gran vitalidad vecinal, buen comercio local y los alquileres más bajos de la capital. Como contrapartida, adolece de un urbanismo fuertemente envejecido, estigmas de seguridad en zonas puntuales y escasez de áreas verdes.'
  },
  'moratalaz': {
    vibe: 'Ciudad dormitorio apacible cubierta de verde',
    description: 'Diseño urbanístico pensado para la clase media trabajadora de los años 60. Es famoso por ser uno de los distritos más arbolados de Madrid y muy seguro. Su debilidad es el fuerte envejecimiento de su población y la falta de oferta cultural o de ocio para un público juvenil.'
  },
  'ciudad-lineal': {
    vibe: 'Contraste entre grandes avenidas y densidad barrial',
    description: 'Distrito heterogéneo que acoge tanto rentas altas en Arturo Soria como grandes zonas obreras. Cuenta con servicios completos y excelentes conexiones. Sus retos son el denso tráfico transversal, ruido constante en sus grandes vías y escasez de parques en las zonas más masificadas.'
  },
  'hortaleza': {
    vibe: 'Expansión residencial moderna con espíritu de pueblo',
    description: 'Distrito de clase media-alta en constante crecimiento. Conserva un encantador casco histórico mezclado con modernos PAUs. Ofrece grandes infraestructuras y zonas familiares. El gran problema es su diseño enfocado al coche, que fragmenta sus barrios e induce atascos en las salidas hacia Madrid.'
  },
  'villaverde': {
    vibe: 'Nudo logístico del sur y clase trabajadora',
    description: 'Distrito periférico de arraigo obrero. Ofrece viviendas a precios razonables y buenas conexiones industriales. Históricamente, sin embargo, sufre de aislamiento urbano al estar estrangulado por carreteras y trenes, y presenta áreas vulnerables con falta de servicios públicos de calidad.'
  },
  'villa-vallecas': {
    vibe: 'Crecimiento joven en el Ensanche del sur',
    description: 'Una mezcla de casco antiguo y enormes desarrollos recientes (PAUs). Atrae a miles de familias jóvenes de clase media por la modernidad y amplitud de sus pisos nuevos. Sus contras son la falta de dotaciones públicas (colegios, ambulatorios), fuerte dependencia del coche y quejas por malos olores en la frontera este.'
  },
  'vicalvaro': {
    vibe: 'Universidad y expansión en la frontera este',
    description: 'Distrito tradicional impulsado por su campus universitario y el masivo desarrollo urbanístico de El Cañaveral. Ofrece un ritmo de vida tranquilo y precios contenidos. La cruz de la moneda es su lejanía respecto al centro, paisaje dominado por polígonos y mala conectividad peatonal.'
  },
  'san-blas': {
    vibe: 'Transformación tecnológica junto a zonas obreras',
    description: 'Distrito de grandes contrastes: alberga potentes parques empresariales y oficinas modernas junto a zonas residenciales de clase media-baja. Ofrece parques espectaculares (Quinta de los Molinos) y empleo local, pero sufre de fragmentación urbana y un fuerte volumen de tráfico comercial.'
  },
  'barajas': {
    vibe: 'Tranquilidad histórica a la sombra del aeropuerto',
    description: 'Antigua villa independiente de clase media, anexionada a Madrid. Ofrece un ambiente de pueblo tranquilo, seguridad y precios moderados muy cerca del aeropuerto. El impacto negativo es claro: severa contaminación acústica, tráfico logístico pesado y lejanía del centro de la ciudad.'
  },
  'pozuelo-de-alarcon': {
    vibe: 'El máximo exponente del lujo periférico residencial',
    description: 'El municipio con la mayor renta per cápita de España. Destaca por sus segurísimas macrourbanizaciones, excelentes colegios internacionales y un entorno forestal privilegiado. Por contra, es una zona de elitismo cerrado, totalmente dependiente del coche privado y precios prohibitivos para el 99%.'
  },
  'las-rozas': {
    vibe: 'Meca del comercio, chalets y la vida en coche',
    description: 'Municipio expansivo muy deseado por familias de clase media-alta. Ofrece amplios chalets, naturaleza y una gigantesca oferta comercial (outlets, centros comerciales). Su talón de Aquiles es la ausencia de un casco urbano vertebrador y los inevitables y crónicos atascos en la autovía A-6.'
  },
  'majadahonda': {
    vibe: 'Calidad de vida suburbana con centro peatonal activo',
    description: 'Población acomodada del noroeste con un envidiable casco histórico peatonal lleno de terrazas y vida comercial. Altamente seguro y verde. Como punto débil, ha crecido hasta saturar sus accesos, sufriendo altísimos precios inmobiliarios y embotellamientos diarios hacia Madrid.'
  },
  'boadilla-del-monte': {
    vibe: 'Desarrollo horizontal inmerso en masas forestales',
    description: 'Municipio de clase alta famoso por su espectacular monte protegido y la calidad de sus chalets unifamiliares. Un oasis verde. Su gran defecto es el aislamiento logístico: el transporte público es deficiente y la dependencia del coche para acceder a la M-50 o M-40 es absoluta.'
  },
  'tres-cantos': {
    vibe: 'Planeamiento urbano y polo tecnológico del norte',
    description: 'Ciudad moderna diseñada desde cero para la clase media-alta. Limpia, segura, muy ordenada y repleta de parques tecnológicos. Su principal crítica es la monotonía de su trazado y la rigidez de su oferta de ocio, además de sufrir embotellamientos frecuentes en la autovía M-607.'
  },
  'alcobendas': {
    vibe: 'Potencia empresarial y dualidad demográfica',
    description: 'Municipio económicamente vibrante, sede de grandes multinacionales. Excelente oferta de empleo y servicios. Su contrapartida es la enorme brecha social interna (desde La Moraleja hasta su denso casco antiguo) y el colapso sistemático del tráfico en el eje norte de la A-1.'
  },
  'san-sebastian-de-los-reyes': {
    vibe: 'Nuevos ensanches familiares a la sombra del comercio',
    description: 'Prolongación natural de Alcobendas, elegida por la clase media para sus expansiones residenciales recientes (Dehesa Vieja). Muy completo en dotaciones y macro-centros comerciales. Padece ruidos por su proximidad a las rutas aéreas de Barajas y falta de encanto tradicional.'
  },
  'alcala-de-henares': {
    vibe: 'Ciudad Patrimonio de la Humanidad con identidad propia',
    description: 'Ciudad de gran tamaño y clase media-baja. Posee un casco histórico universitario bellísimo y una vida cultural envidiable, sin ser un mero "barrio dormitorio". El problema es su extrema lejanía a Madrid capital, convirtiendo los traslados diarios en un arduo reto logístico.'
  },
  'torrejon-de-ardoz': {
    vibe: 'Dinamismo festivo y crecimiento periférico',
    description: 'Municipio obrero que ha apostado fuertemente por mejorar sus infraestructuras, el ocio y las zonas verdes familiares. A pesar de estos avances atractivos, el urbanismo es muy denso, está encajonado por vías rápidas y sufre cierta contaminación acústica por la base aérea.'
  },
  'rivas-vaciamadrid': {
    vibe: 'El paraíso del chalet adosado familiar',
    description: 'Ciudad joven de clase media basada en la proliferación de unifamiliares con parcela y piscina. Excelente red de parques e instalaciones deportivas. Su modelo expansivo, sin embargo, ha colapsado las infraestructuras de salida (A-3) y ha dejado insuficientes los servicios públicos (metro colapsado, colegios).'
  },
  'getafe': {
    vibe: 'La capital industrial y universitaria del sur',
    description: 'Municipio consolidado de clase media-baja. Destaca por albergar un potente campus universitario, hospitales de referencia y fuerte actividad económica. En su contra, el peso de la industria satura el aire, sus barrios céntricos acusan la edad de los edificios y los atascos son la norma.'
  },
  'leganes': {
    vibe: 'Ciudad dormitorio consolidada y verde',
    description: 'Municipio obrero y de clase media que ha sabido rodearse de abundantes parques (Polvoranca). Vida de barrio arraigada y servicios maduros. Sus retos pasan por la antigüedad de su parque inmobiliario, falta de aparcamiento en los barrios originales y escasa oferta de empleo local cualificado.'
  },
  'alcorcon': {
    vibe: 'Rodeado de macro-comercio y vías rápidas',
    description: 'Municipio del suroeste de clase media-baja. Dispone de la mayor oferta de centros comerciales de Madrid, atrayendo a miles de visitantes. Ese es también su lastre: el comercio de cercanía es débil, el centro urbano es gris y la ciudad está fragmentada por nudos de autovías masivos.'
  },
  'mostoles': {
    vibe: 'El gigante demográfico del sur madrileño',
    description: 'La ciudad más poblada de la periferia (clase trabajadora). Goza de infraestructuras propias maduras (hospital, universidad), operando casi de forma autónoma. No obstante, sus residentes que trabajan en Madrid sufren un desgaste diario severo por la masificación de la autovía A-5 y los Cercanías.'
  },
  'fuenlabrada': {
    vibe: 'Tejido obrero y fuerza industrial logística',
    description: 'Ciudad de arraigo trabajador y clase media-baja. Tiene un inmenso motor logístico, precios de vivienda muy competitivos y un fuerte sentido de comunidad. En la balanza negativa: cuenta con un urbanismo duro, escasas zonas verdes emblemáticas y aislamiento logístico crónico frente al norte de Madrid.'
  },
  'parla': {
    vibe: 'Residencia asequible en la periferia profunda',
    description: 'Municipio de los más accesibles económicamente de la región. Acoge a población de rentas bajas y clase trabajadora gracias a sus bajos precios. Sus problemas son estructurales: escasez de dotaciones municipales, trenes de cercanías siempre desbordados y estigmas persistentes de vulnerabilidad socioeconómica.'
  },
  'collado-villalba': {
    vibe: 'Centro de gravedad comercial de la Sierra',
    description: 'Municipio fundamental para la sierra noroeste (clase media). Mezcla el entorno montañoso con una inagotable oferta comercial y de servicios. Ha pagado el precio de su popularidad con masificación, tráfico denso y pérdida de su identidad rural a favor del hormigón.'
  },
  'torrelodones': {
    vibe: 'Burguesía serrana partida por la autopista',
    description: 'Población de rentas altas que busca refugio en las estribaciones de la sierra. Seguridad extrema, grandes fincas y un envidiable entorno natural. Sus puntos débiles son la partición física del pueblo por la autovía A-6, los altos precios y la absoluta dependencia del coche privado.'
  }
}

function updateDescriptions() {
  console.log('Rewriting districts.ts descriptions with balanced tone...')
  let content = fs.readFileSync(DISTRICTS_FILE, 'utf-8')
  
  const blockRegex = /id:\s*'([^']+)'([\s\S]*?)vibe:\s*'[^']*',([\s\S]*?)description:\s*'[^']*',/g
  
  content = content.replace(blockRegex, (fullMatch, id, beforeVibe, beforeDesc) => {
    const newData = NEW_TEXTS[id]
    if (!newData) {
      console.warn(`No new text found for district ${id}`)
      return fullMatch
    }
    
    // Construct the new block preserving the exact formatting
    return `id: '${id}'${beforeVibe}vibe: '${newData.vibe}',${beforeDesc}description: '${newData.description}',`
  })
  
  fs.writeFileSync(DISTRICTS_FILE, content)
  console.log('Descriptions successfully updated with balanced approach!')
}

updateDescriptions()
