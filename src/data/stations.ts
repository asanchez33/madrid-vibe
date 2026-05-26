// Estaciones de Metro, Cercanías y Metro Ligero de Madrid
// Coordenadas aproximadas — suficientes para localización en el mapa

export type StationType = 'metro' | 'cercanias' | 'lightrail'

export interface Station {
  id: string
  name: string
  lat: number
  lng: number
  type: StationType
  lines: string[]          // Líneas que pasan por esta estación
  isInterchange: boolean   // ≥ 2 líneas distintas
}

// Colores oficiales de las líneas de Metro de Madrid
export const METRO_LINE_COLORS: Record<string, string> = {
  L1: '#00b3e3',
  L2: '#e30613',
  L3: '#ffcc00',
  L4: '#994b98',
  L5: '#009e4e',
  L6: '#9b9b9b',
  L7: '#f5821f',
  L8: '#f47bbc',
  L9: '#9d1d96',
  L10: '#1a3e8e',
  L11: '#007b41',
  L12: '#b5a300',
  ML1: '#009e4e',
  ML2: '#009e4e',
  ML3: '#009e4e',
}

export const CERCANIAS_COLOR = '#005ca9'

// ─── METRO ────────────────────────────────────────────────────────────────────
// Incluye: intercambios, terminales y estaciones clave de cada línea

export const METRO_STATIONS: Station[] = [
  // ── L1 ──
  { id: 'l1-pinar', name: 'Pinar de Chamartín', lat: 40.4879, lng: -3.6793, type: 'metro', lines: ['L1', 'L4'], isInterchange: true },
  { id: 'l1-castilla', name: 'Plaza de Castilla', lat: 40.4820, lng: -3.6905, type: 'metro', lines: ['L1', 'L9', 'L10'], isInterchange: true },
  { id: 'l1-tetuan', name: 'Tetuán', lat: 40.4484, lng: -3.7009, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-cuatro-caminos', name: 'Cuatro Caminos', lat: 40.4454, lng: -3.7022, type: 'metro', lines: ['L1', 'L2', 'L6', 'L7'], isInterchange: true },
  { id: 'l1-rios-rosas', name: 'Ríos Rosas', lat: 40.4411, lng: -3.6992, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-iglesia', name: 'Iglesia', lat: 40.4358, lng: -3.7030, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-bilbao', name: 'Bilbao', lat: 40.4283, lng: -3.7042, type: 'metro', lines: ['L1', 'L4'], isInterchange: true },
  { id: 'l1-tribunal', name: 'Tribunal', lat: 40.4249, lng: -3.7025, type: 'metro', lines: ['L1', 'L10'], isInterchange: true },
  { id: 'l1-gran-via', name: 'Gran Vía', lat: 40.4201, lng: -3.7048, type: 'metro', lines: ['L1', 'L5'], isInterchange: true },
  { id: 'l1-sol', name: 'Sol', lat: 40.4168, lng: -3.7038, type: 'metro', lines: ['L1', 'L2', 'L3'], isInterchange: true },
  { id: 'l1-tirso', name: 'Tirso de Molina', lat: 40.4130, lng: -3.7048, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-anton', name: 'Antón Martín', lat: 40.4113, lng: -3.6979, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-atocha', name: 'Atocha Renfe', lat: 40.4064, lng: -3.6895, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-mendez', name: 'Méndez Álvaro', lat: 40.3988, lng: -3.6885, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-pacifico', name: 'Pacífico', lat: 40.3971, lng: -3.6815, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-vallekas', name: 'Portazgo', lat: 40.3888, lng: -3.6642, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-miguel', name: 'Miguel Hernández', lat: 40.3848, lng: -3.6527, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-sierra', name: 'Sierra de Guadalupe', lat: 40.3805, lng: -3.6358, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-villa-vallekas', name: 'Villa de Vallecas', lat: 40.3769, lng: -3.6205, type: 'metro', lines: ['L1'], isInterchange: false },
  { id: 'l1-congosto', name: 'Congosto', lat: 40.3736, lng: -3.6063, type: 'metro', lines: ['L1'], isInterchange: false },
  // ── L2 ──
  { id: 'l2-las-rosas', name: 'Las Rosas', lat: 40.4489, lng: -3.6079, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-ventas', name: 'Ventas', lat: 40.4313, lng: -3.6596, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-goya', name: 'Goya', lat: 40.4252, lng: -3.6787, type: 'metro', lines: ['L2', 'L4'], isInterchange: true },
  { id: 'l2-retiro', name: 'Retiro', lat: 40.4202, lng: -3.6850, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-banco', name: 'Banco de España', lat: 40.4196, lng: -3.6940, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-sevilla', name: 'Sevilla', lat: 40.4192, lng: -3.7002, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-opera', name: 'Ópera', lat: 40.4184, lng: -3.7111, type: 'metro', lines: ['L2', 'L5', 'R'], isInterchange: true },
  { id: 'l2-noviciado', name: 'Noviciado', lat: 40.4228, lng: -3.7097, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-san-bernardo', name: 'San Bernardo', lat: 40.4267, lng: -3.7072, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-quevedo', name: 'Quevedo', lat: 40.4339, lng: -3.7046, type: 'metro', lines: ['L2'], isInterchange: false },
  { id: 'l2-canal', name: 'Canal', lat: 40.4384, lng: -3.7070, type: 'metro', lines: ['L2', 'L7'], isInterchange: true },
  // ── L3 ──
  { id: 'l3-villaverde', name: 'Villaverde Alto', lat: 40.3460, lng: -3.6975, type: 'metro', lines: ['L3'], isInterchange: false },
  { id: 'l3-oporto', name: 'Oporto', lat: 40.3952, lng: -3.7132, type: 'metro', lines: ['L3'], isInterchange: false },
  { id: 'l3-embajadores', name: 'Embajadores', lat: 40.4051, lng: -3.7020, type: 'metro', lines: ['L3', 'L5'], isInterchange: true },
  { id: 'l3-lavapies', name: 'Lavapiés', lat: 40.4092, lng: -3.7028, type: 'metro', lines: ['L3'], isInterchange: false },
  { id: 'l3-callao', name: 'Callao', lat: 40.4192, lng: -3.7068, type: 'metro', lines: ['L3', 'L5'], isInterchange: true },
  { id: 'l3-arguelles', name: 'Argüelles', lat: 40.4264, lng: -3.7141, type: 'metro', lines: ['L3', 'L4', 'L6'], isInterchange: true },
  { id: 'l3-moncloa', name: 'Moncloa', lat: 40.4338, lng: -3.7198, type: 'metro', lines: ['L3', 'L6'], isInterchange: true },
  // ── L4 ──
  { id: 'l4-arturo', name: 'Arturo Soria', lat: 40.4502, lng: -3.6418, type: 'metro', lines: ['L4'], isInterchange: false },
  { id: 'l4-parque-sta-maria', name: 'Parque de Santa María', lat: 40.4528, lng: -3.6345, type: 'metro', lines: ['L4'], isInterchange: false },
  { id: 'l4-hortaleza', name: 'Hortaleza', lat: 40.4765, lng: -3.6378, type: 'metro', lines: ['L4'], isInterchange: false },
  { id: 'l4-mar-cristal', name: 'Mar de Cristal', lat: 40.4757, lng: -3.6517, type: 'metro', lines: ['L4', 'L7'], isInterchange: true },
  { id: 'l4-garcia-nob', name: 'García Noblejas', lat: 40.4353, lng: -3.6358, type: 'metro', lines: ['L4', 'L7'], isInterchange: true },
  { id: 'l4-alonso', name: 'Alonso Martínez', lat: 40.4290, lng: -3.6928, type: 'metro', lines: ['L4', 'L5', 'L10'], isInterchange: true },
  { id: 'l4-colon', name: 'Colón', lat: 40.4253, lng: -3.6898, type: 'metro', lines: ['L4', 'L9'], isInterchange: true },
  { id: 'l4-diego', name: 'Diego de León', lat: 40.4380, lng: -3.6833, type: 'metro', lines: ['L4', 'L5', 'L6'], isInterchange: true },
  { id: 'l4-principe', name: 'Príncipe de Vergara', lat: 40.4265, lng: -3.6817, type: 'metro', lines: ['L2', 'L9'], isInterchange: true },
  // ── L5 ──
  { id: 'l5-alameda', name: 'Alameda de Osuna', lat: 40.4617, lng: -3.5992, type: 'metro', lines: ['L5'], isInterchange: false },
  { id: 'l5-canillejas', name: 'Canillejas', lat: 40.4433, lng: -3.6047, type: 'metro', lines: ['L5'], isInterchange: false },
  { id: 'l5-pueblo-nuevo', name: 'Pueblo Nuevo', lat: 40.4358, lng: -3.6412, type: 'metro', lines: ['L1', 'L5'], isInterchange: true },
  { id: 'l5-ventas-l5', name: 'Las Musas', lat: 40.4421, lng: -3.6258, type: 'metro', lines: ['L5'], isInterchange: false },
  { id: 'l5-nunez', name: 'Núñez de Balboa', lat: 40.4356, lng: -3.6828, type: 'metro', lines: ['L5', 'L9'], isInterchange: true },
  { id: 'l5-aluche', name: 'Aluche', lat: 40.3892, lng: -3.7442, type: 'metro', lines: ['L5'], isInterchange: false },
  { id: 'l5-campamento', name: 'Campamento', lat: 40.3833, lng: -3.7591, type: 'metro', lines: ['L5'], isInterchange: false },
  // ── L6 (Circular) ──
  { id: 'l6-ciudad-uni', name: 'Ciudad Universitaria', lat: 40.4414, lng: -3.7275, type: 'metro', lines: ['L6'], isInterchange: false },
  { id: 'l6-metropolitano', name: 'Metropolitano', lat: 40.4514, lng: -3.7231, type: 'metro', lines: ['L6', 'L7'], isInterchange: true },
  { id: 'l6-nuevos-min', name: 'Nuevos Ministerios', lat: 40.4477, lng: -3.6930, type: 'metro', lines: ['L6', 'L8', 'L10'], isInterchange: true },
  { id: 'l6-gregorio', name: 'Gregorio Marañón', lat: 40.4395, lng: -3.6788, type: 'metro', lines: ['L7', 'L10'], isInterchange: true },
  { id: 'l6-laguna', name: 'Laguna', lat: 40.3990, lng: -3.7239, type: 'metro', lines: ['L6'], isInterchange: false },
  { id: 'l6-principe-pio', name: 'Príncipe Pío', lat: 40.4128, lng: -3.7198, type: 'metro', lines: ['L6', 'L10', 'R'], isInterchange: true },
  // ── L7 ──
  { id: 'l7-pitis', name: 'Pitis', lat: 40.4911, lng: -3.6761, type: 'metro', lines: ['L7', 'L9'], isInterchange: true },
  { id: 'l7-fuencarral', name: 'Fuencarral', lat: 40.4773, lng: -3.6699, type: 'metro', lines: ['L7'], isInterchange: false },
  { id: 'l7-guzman', name: 'Guzmán el Bueno', lat: 40.4375, lng: -3.7148, type: 'metro', lines: ['L7'], isInterchange: false },
  { id: 'l7-islas', name: 'Islas Filipinas', lat: 40.4397, lng: -3.7171, type: 'metro', lines: ['L7'], isInterchange: false },
  // ── L8 ──
  { id: 'l8-chamartin', name: 'Chamartín', lat: 40.4724, lng: -3.6882, type: 'metro', lines: ['L8', 'L10'], isInterchange: true },
  { id: 'l8-barajas', name: 'Barajas', lat: 40.4707, lng: -3.5805, type: 'metro', lines: ['L8'], isInterchange: false },
  { id: 'l8-t123', name: 'Aeropuerto T1-T2-T3', lat: 40.4714, lng: -3.5652, type: 'metro', lines: ['L8'], isInterchange: false },
  { id: 'l8-t4', name: 'Aeropuerto T4', lat: 40.4875, lng: -3.5762, type: 'metro', lines: ['L8'], isInterchange: false },
  // ── L9 ──
  { id: 'l9-herrera', name: 'Herrera Oria', lat: 40.4970, lng: -3.6894, type: 'metro', lines: ['L9'], isInterchange: false },
  { id: 'l9-colombia', name: 'Colombia', lat: 40.4524, lng: -3.6808, type: 'metro', lines: ['L9'], isInterchange: false },
  { id: 'l9-sainz', name: 'Sainz de Baranda', lat: 40.4183, lng: -3.6699, type: 'metro', lines: ['L9'], isInterchange: false },
  { id: 'l9-pavones', name: 'Pavones', lat: 40.3895, lng: -3.6394, type: 'metro', lines: ['L9'], isInterchange: false },
  { id: 'l9-arganda', name: 'Arganda del Rey', lat: 40.2985, lng: -3.4508, type: 'metro', lines: ['L9'], isInterchange: false },
  // ── L10 ──
  { id: 'l10-las-tablas', name: 'Las Tablas', lat: 40.5027, lng: -3.6614, type: 'metro', lines: ['L10'], isInterchange: false },
  { id: 'l10-lago', name: 'Lago', lat: 40.4117, lng: -3.7237, type: 'metro', lines: ['L10'], isInterchange: false },
  { id: 'l10-casa-campo', name: 'Casa de Campo', lat: 40.4150, lng: -3.7388, type: 'metro', lines: ['L10'], isInterchange: false },
  { id: 'l10-batan', name: 'Batán', lat: 40.3998, lng: -3.7368, type: 'metro', lines: ['L10'], isInterchange: false },
  { id: 'l10-empalme', name: 'Empalme', lat: 40.3907, lng: -3.7478, type: 'metro', lines: ['L10'], isInterchange: false },
  { id: 'l10-cuatro-vientos', name: 'Cuatro Vientos', lat: 40.3777, lng: -3.7572, type: 'metro', lines: ['L10'], isInterchange: false },
  // ── L12 (Metro Sur) ──
  { id: 'l12-el-casar', name: 'El Casar', lat: 40.3283, lng: -3.7630, type: 'metro', lines: ['L12'], isInterchange: false },
  { id: 'l12-getafe', name: 'El Bercial', lat: 40.3099, lng: -3.7638, type: 'metro', lines: ['L12'], isInterchange: false },
  { id: 'l12-parque-leganes', name: 'Pradillo', lat: 40.3190, lng: -3.7826, type: 'metro', lines: ['L12'], isInterchange: false },
  { id: 'l12-alcorc-hospital', name: 'Hospital de Móstoles', lat: 40.3305, lng: -3.8340, type: 'metro', lines: ['L12'], isInterchange: false },
]

// ─── CERCANÍAS ────────────────────────────────────────────────────────────────

export const CERCANIAS_STATIONS: Station[] = [
  { id: 'c-atocha', name: 'Madrid-Atocha', lat: 40.4060, lng: -3.6898, type: 'cercanias', lines: ['C1', 'C2', 'C3', 'C4', 'C7', 'C10'], isInterchange: true },
  { id: 'c-chamartin', name: 'Chamartín', lat: 40.4726, lng: -3.6876, type: 'cercanias', lines: ['C1', 'C2', 'C3', 'C4', 'C7', 'C8', 'C10'], isInterchange: true },
  { id: 'c-nuevos-min', name: 'Nuevos Ministerios', lat: 40.4477, lng: -3.6930, type: 'cercanias', lines: ['C8', 'C10'], isInterchange: true },
  { id: 'c-recoletos', name: 'Recoletos', lat: 40.4235, lng: -3.6894, type: 'cercanias', lines: ['C1', 'C2', 'C7', 'C10'], isInterchange: true },
  { id: 'c-sol', name: 'Sol', lat: 40.4168, lng: -3.7038, type: 'cercanias', lines: ['C3', 'C4'], isInterchange: true },
  { id: 'c-principe-pio', name: 'Príncipe Pío', lat: 40.4128, lng: -3.7198, type: 'cercanias', lines: ['C8'], isInterchange: true },
  { id: 'c-mendez-alvaro', name: 'Méndez Álvaro', lat: 40.3988, lng: -3.6878, type: 'cercanias', lines: ['C1'], isInterchange: false },
  { id: 'c-delicias', name: 'Delicias', lat: 40.3969, lng: -3.6938, type: 'cercanias', lines: ['C3', 'C4'], isInterchange: false },
  { id: 'c-embajadores', name: 'Embajadores', lat: 40.4051, lng: -3.7020, type: 'cercanias', lines: ['C3', 'C4'], isInterchange: false },
  { id: 'c-vicálvaro', name: 'Vicálvaro', lat: 40.3895, lng: -3.6040, type: 'cercanias', lines: ['C1', 'C2', 'C7', 'C10'], isInterchange: false },
  { id: 'c-vallecas', name: 'Vallecas', lat: 40.3764, lng: -3.6468, type: 'cercanias', lines: ['C1'], isInterchange: false },
  { id: 'c-villaverde-alto', name: 'Villaverde Alto', lat: 40.3460, lng: -3.6975, type: 'cercanias', lines: ['C3'], isInterchange: false },
  { id: 'c-villaverde-bajo', name: 'Villaverde Bajo', lat: 40.3380, lng: -3.7048, type: 'cercanias', lines: ['C3', 'C4'], isInterchange: false },
  { id: 'c-getafe-centro', name: 'Getafe Centro', lat: 40.3082, lng: -3.7385, type: 'cercanias', lines: ['C4'], isInterchange: false },
  { id: 'c-alcorcon', name: 'Alcorcón', lat: 40.3487, lng: -3.8245, type: 'cercanias', lines: ['C5'], isInterchange: false },
  { id: 'c-mostoles', name: 'Móstoles Central', lat: 40.3259, lng: -3.8627, type: 'cercanias', lines: ['C5'], isInterchange: false },
  { id: 'c-parla', name: 'Parla', lat: 40.2406, lng: -3.7762, type: 'cercanias', lines: ['C4a'], isInterchange: false },
  { id: 'c-leganes', name: 'Leganés', lat: 40.3286, lng: -3.7600, type: 'cercanias', lines: ['C4a'], isInterchange: false },
  { id: 'c-pozuelo', name: 'Pozuelo', lat: 40.4354, lng: -3.8048, type: 'cercanias', lines: ['C7'], isInterchange: false },
  { id: 'c-majadahonda', name: 'Majadahonda', lat: 40.4724, lng: -3.8727, type: 'cercanias', lines: ['C7'], isInterchange: false },
  { id: 'c-las-matas', name: 'Las Matas', lat: 40.5390, lng: -3.9071, type: 'cercanias', lines: ['C8'], isInterchange: false },
  { id: 'c-el-escorial', name: 'El Escorial', lat: 40.5835, lng: -4.1462, type: 'cercanias', lines: ['C8a'], isInterchange: false },
  { id: 'c-alcala', name: 'Alcalá de Henares', lat: 40.4814, lng: -3.3690, type: 'cercanias', lines: ['C2', 'C7'], isInterchange: false },
  { id: 'c-torrejon', name: 'Torrejón de Ardoz', lat: 40.4614, lng: -3.4686, type: 'cercanias', lines: ['C2'], isInterchange: false },
  { id: 'c-coslada', name: 'Coslada', lat: 40.4353, lng: -3.5508, type: 'cercanias', lines: ['C1', 'C2'], isInterchange: false },
]

// ─── METRO LIGERO ─────────────────────────────────────────────────────────────

export const LIGHTRAIL_STATIONS: Station[] = [
  // ML1 (Pinar de Chamartín - Las Tablas)
  { id: 'ml1-las-tablas', name: 'Las Tablas (ML1)', lat: 40.5015, lng: -3.6582, type: 'lightrail', lines: ['ML1'], isInterchange: false },
  { id: 'ml1-sanchinarro', name: 'Sanchinarro', lat: 40.4962, lng: -3.6483, type: 'lightrail', lines: ['ML1'], isInterchange: false },
  // ML2 (Colonia Jardín - Estación de Móstoles)
  { id: 'ml2-colonia', name: 'Colonia Jardín (ML2)', lat: 40.3835, lng: -3.7652, type: 'lightrail', lines: ['ML2'], isInterchange: false },
  { id: 'ml2-mostoles', name: 'Móstoles El Soto', lat: 40.3313, lng: -3.8488, type: 'lightrail', lines: ['ML2'], isInterchange: false },
  // ML3 (Puerta de Boadilla - Colonia Jardín)
  { id: 'ml3-boadilla', name: 'Boadilla Pueblo', lat: 40.4073, lng: -3.8811, type: 'lightrail', lines: ['ML3'], isInterchange: false },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────

export const ALL_STATIONS: Station[] = [
  ...METRO_STATIONS,
  ...CERCANIAS_STATIONS,
  ...LIGHTRAIL_STATIONS,
]

/** Color a mostrar en el mapa para una estación (usa la primera línea) */
export function stationColor(station: Station): string {
  if (station.type === 'cercanias') return CERCANIAS_COLOR
  if (station.type === 'lightrail') return '#009e4e'
  const firstLine = station.lines[0]
  return METRO_LINE_COLORS[firstLine] ?? '#6b7280'
}
