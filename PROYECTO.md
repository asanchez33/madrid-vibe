# 🗺️ Madrid Vibe — Documentación del Proyecto

> Encuentra tu barrio ideal en Madrid antes de mudarte.

---

## 📌 Origen del proyecto

El proyecto nació de una necesidad real: **mudarse a Madrid sin conocer la ciudad**. Para elegir dónde vivir, hay que visitar muchas zonas, entender su "vibra", su nivel de comercio, cómo están conectadas, qué tan seguras son, cuánto cuesta vivir allí y si encajan con el estilo de vida de cada persona.

Madrid Vibe resuelve este problema con un **mapa interactivo e inteligente** que centraliza toda esta información y la filtra según las preferencias personales del usuario.

---

## 🎯 Problema que resuelve

Cuando te mudas a una ciudad nueva, necesitas saber:

| Pregunta | Lo que Madrid Vibe responde |
|---|---|
| ¿Cómo es la "vibra" de la zona? | Tagline y descripción cualitativa de cada distrito |
| ¿Hay comercios, bares, restaurantes? | Score de densidad comercial (1–5) |
| ¿Cómo me muevo sin coche? | Líneas de metro, cercanías, bus y metro ligero |
| ¿Cuánto cuesta vivir allí? | Precio medio/m², alquiler mensual estimado y comparativa con la media de Madrid |
| ¿Es seguro? | Score de seguridad (1–5) |
| ¿Hay colegios? | Score de oferta educativa (1–5) |
| ¿Hay parques? | Score de zonas verdes (1–5) |
| ¿Es un barrio diverso o homogéneo? | Score de multiculturalidad (1–5) |
| ¿Puedo aparcar? | Score de disponibilidad de parking (1–5) |
| ¿Qué zona encaja con mi presupuesto? | Motor de compatibilidad con coloreado en el mapa |

---

## 🏗️ Arquitectura general

```
madrid-vibe/
├── public/                        # Assets estáticos (GeoJSON, iconos)
│   ├── madrid-districts.geojson   # Polígonos de los 21 distritos municipales de Madrid
│   ├── madrid-metro.geojson       # Red de metro de Madrid
│   ├── metro-municipalities.geojson  # Municipios del área metropolitana
│   └── ring-roads.geojson         # Rondas M-30 y M-40
│
├── src/
│   ├── types/
│   │   └── district.ts            # Tipos TypeScript del dominio
│   │
│   ├── data/
│   │   └── districts.ts           # Dataset curado de 39 zonas del área metropolitana
│   │
│   ├── store/
│   │   └── useAppStore.ts         # Estado global (Zustand)
│   │
│   ├── api/
│   │   └── news.ts                # Integración con NewsAPI.org
│   │
│   ├── utils/
│   │   └── matching.ts            # Motor de compatibilidad usuario↔distrito
│   │
│   ├── components/
│   │   ├── MapView.tsx            # Mapa interactivo (Leaflet + react-leaflet)
│   │   ├── DistrictPanel.tsx      # Panel lateral con detalle del distrito
│   │   ├── BarrioSearch.tsx       # Buscador de barrios con autocomplete
│   │   └── Wizard/
│   │       ├── OnboardingWizard.tsx  # Wizard de preferencias (5 pasos)
│   │       └── WizardStep.tsx        # Componente base de paso del wizard
│   │
│   ├── App.tsx                    # Componente raíz — orquesta toda la UI
│   └── main.tsx                   # Punto de entrada React
│
├── package.json
├── vite.config.ts
└── .env.local                     # Variables de entorno (VITE_NEWS_API_KEY)
```

---

## 🛠️ Stack tecnológico

| Tecnología | Versión | Rol |
|---|---|---|
| **React** | 19.x | Framework UI |
| **TypeScript** | 6.x | Tipado estático |
| **Vite** | 8.x | Bundler y dev server |
| **Tailwind CSS** | 4.x | Estilos (integrado vía `@tailwindcss/vite`) |
| **Leaflet** + **react-leaflet** | 1.9 / 5.x | Mapas interactivos |
| **Zustand** | 5.x | Estado global ligero |
| **ESLint** + eslint-plugin-react-hooks | 10.x / 7.x | Linting estricto |
| **NewsAPI.org** | REST API | Noticias recientes por distrito (opcional) |
| **CARTO** | tile CDN | Capa base del mapa (estilo "light_all") |

---

## 🗂️ Modelo de datos

### `District` — la entidad central

```typescript
interface District {
  id: string                  // slug único (e.g., 'centro', 'salamanca')
  name: string                // nombre oficial del distrito
  geojsonName: string         // nombre exacto en el GeoJSON para hacer match
  vibe: string                // tagline corto (e.g., "El corazón palpitante de Madrid")
  description: string         // descripción extensa del distrito
  socialClass: SocialClass    // 'baja' | 'media-baja' | 'media' | 'media-alta' | 'alta'
  barrios: string[]           // barrios incluidos en el distrito
  scores: DistrictScores      // 8 dimensiones puntuadas de 1 a 5
  transport: DistrictTransport
  prices: DistrictPrices
  pros: string[]
  cons: string[]
}
```

### `DistrictScores` — 8 dimensiones

| Campo | Descripción |
|---|---|
| `commerceDensity` | Densidad de comercios y restaurantes |
| `transport` | Conectividad en transporte público |
| `parking` | Disponibilidad de aparcamiento |
| `schools` | Centros educativos y colegios |
| `multicultural` | Diversidad cultural y presencia migrante |
| `carTraffic` | Intensidad del tráfico de coches |
| `parks` | Acceso a parques y zonas verdes |
| `safety` | Percepción de seguridad ciudadana |

### `UserPreferences` — lo que captura el wizard

```typescript
interface UserPreferences {
  budget: { min: number; max: number }  // rango de alquiler en €/mes
  commerceDensity: number       // nivel deseado de comercio (1–5)
  needsMetro: boolean
  needsCercanias: boolean
  parkingImportance: number     // 1–5
  schoolsImportance: number     // 1–5
  parksImportance: number       // 1–5
  safetyImportance: number      // 1–5
  multiculturalDesired: number  // 1–5
}
```

---

## 🧠 Motor de compatibilidad (`matching.ts`)

El algoritmo puntúa cada distrito de **0 a 100** comparando sus características con las preferencias del usuario. Los pesos por categoría son:

| Criterio | Peso máximo | Lógica |
|---|---|---|
| **Presupuesto** | 30 pts | Dentro del rango → 30. Por debajo del mínimo → 20. Por encima → penalización proporcional |
| **Transporte** | 20 pts | 10 pts por metro si lo necesita, 10 pts por cercanías si lo necesita |
| **Densidad comercial** | 15 pts | Penalización proporcional a la diferencia con el nivel deseado |
| **Colegios** | `importancia × 2` pts | Score del distrito × peso ponderado |
| **Parques** | `importancia × 2` pts | Score del distrito × peso ponderado |
| **Seguridad** | `importancia × 2` pts | Score del distrito × peso ponderado |
| **Diversidad** | 4–8 pts | Penalización por diferencia al nivel deseado |
| **Parking** | `importancia × 1.5` pts | Score del distrito × peso ponderado |

**Clasificación del nivel de compatibilidad:**
- 🟢 **Alta** (≥ 65%) — Muy compatible
- 🟡 **Media** (40–64%) — Compatibilidad parcial
- ⚪ **Baja** (< 40%) — Poco compatible

---

## 🧭 Flujo de usuario (UX)

```
Inicio de la app
      │
      ▼
┌─────────────────────────────────────┐
│   WIZARD de preferencias (modal)    │
│                                     │
│  Paso 1 → Presupuesto (sliders)     │
│  Paso 2 → Ambiente del barrio       │
│           (cards con foto)          │
│  Paso 3 → Transporte necesario      │
│           (multi-selección)         │
│  Paso 4 → Prioridades               │
│           (sliders de importancia)  │
│  Paso 5 → Resumen + confirmar       │
└─────────────┬───────────────────────┘
              │ onComplete()
              │ (o "Explorar sin filtros →")
              ▼
┌─────────────────────────────────────┐
│   MAPA INTERACTIVO (pantalla completa) │
│                                     │
│  • Distritos coloreados por         │
│    compatibilidad (verde/amarillo/  │
│    gris) o por nivel socioeconómico │
│  • Tooltip al hacer hover           │
│  • Rondas M-30 y M-40 superpuestas  │
│  • Leyenda inferior izquierda       │
│  • Buscador de barrios (header)     │
│  • Contador de compatibles (centro) │
└─────────────┬───────────────────────┘
              │ clic en un distrito
              ▼
┌─────────────────────────────────────┐
│   PANEL LATERAL (slide-in derecha)  │
│                                     │
│  • Badge de compatibilidad          │
│  • Clase socioeconómica             │
│  • Lista de barrios del distrito    │
│  • Descripción larga                │
│  • Precios (€/mes, €/m², vs media)  │
│  • Líneas de transporte             │
│  • 8 barras de scores               │
│  • Pros y contras                   │
│  • Noticias recientes (NewsAPI)     │
└─────────────────────────────────────┘
```

---

## 📊 Dataset incluido

El archivo `src/data/districts.ts` contiene **39 zonas** del área metropolitana de Madrid, cubriendo:

- Los **21 distritos municipales** de la ciudad de Madrid
- Municipios del área metropolitana relevantes (Pozuelo, Majadahonda, Las Rozas, Alcobendas, Getafe, Leganés, etc.)

**Referencia de precios:** Media de Madrid ciudad = **23,3 €/m²/mes** (fuente: Idealista, abril 2026).

Todos los scores son estimaciones curadas basadas en datos públicos de OpenStreetMap, datos.madrid.es e INE. **No se usa ningún Excel externo** — todo el dataset vive en el código y puede actualizarse con datos de APIs públicas.

---

## 🔌 Integraciones externas

### NewsAPI.org (opcional)
Muestra noticias recientes sobre cada distrito en el panel lateral.

**Configuración:**
1. Crea una cuenta gratuita en [newsapi.org/register](https://newsapi.org/register)
2. Añade tu clave en `.env.local`:
   ```
   VITE_NEWS_API_KEY=tu_clave_aqui
   ```
3. Sin la clave, el panel simplemente no muestra la sección de noticias (degradación elegante).

> ⚠️ **Nota de producción:** NewsAPI bloquea llamadas desde dominios que no sean `localhost` en el plan gratuito. Para producción, implementar un proxy con una función serverless (Vercel Edge Function / Netlify Function) que oculte la API key del cliente.

### Datos GeoJSON (incluidos en `/public`)
| Archivo | Fuente | Uso |
|---|---|---|
| `madrid-districts.geojson` | datos.madrid.es / OpenStreetMap | Polígonos de distritos |
| `madrid-metro.geojson` | OpenStreetMap / Metro de Madrid | Red de metro (actualmente cargado como capa de distritos en MapView) |
| `metro-municipalities.geojson` | OSM | Municipios del área metropolitana |
| `ring-roads.geojson` | OSM | Trazado M-30 y M-40 |

---

## 🧩 Componentes principales

### `App.tsx` — Orquestador raíz
Gestiona el estado de alto nivel: qué wizard mostrar, qué distrito está seleccionado, y cuándo calcular los matches. Actúa como "director de orquesta" pero no contiene lógica de negocio.

### `OnboardingWizard.tsx` — 5 pasos de preferencias
Wizard modal con 5 pasos lineales. Cada paso es independiente y el usuario puede volver atrás. El paso 2 usa imágenes de Unsplash para hacer la selección de "ambiente" más visual e intuitiva.

### `MapView.tsx` — Mapa interactivo
Usa `react-leaflet` con el tile layer de CARTO (estilo limpio y minimalista). Los distritos se pintan con `GeoJSON` de Leaflet. El color de cada polígono depende de si hay filtros activos (compatibilidad) o no (clase social). Incluye tooltips al hacer hover con el nombre, vibe y precio del distrito.

### `DistrictPanel.tsx` — Panel de detalle
Panel lateral que aparece con una animación slide-in desde la derecha. Muestra toda la información del distrito: badge de compatibilidad, precios, transporte, scores en barras de progreso, pros/contras y noticias. Incluye una llamada asíncrona a NewsAPI al cambiar de distrito.

### `BarrioSearch.tsx` — Buscador con autocomplete
Buscador que permite buscar por **nombre de barrio** (no solo por distrito). Indexa todos los barrios de todos los distritos y muestra hasta 8 resultados. Usa un portal de React para renderizar el dropdown encima de todo el resto de la UI.

### `matching.ts` — Algoritmo de compatibilidad
Función pura `computeMatches(districts, prefs)` que devuelve un array de `DistrictMatch[]` con score 0–100 y nivel high/medium/low para cada distrito.

---

## 🔧 Comandos de desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (http://localhost:5173)
npm run dev

# Linting
npm run lint

# Build de producción
npm run build

# Previsualizar el build
npm run preview
```

---

## 🚀 Estado actual del proyecto

### ✅ Funcionalidades implementadas
- [x] Wizard de onboarding con 5 pasos
- [x] Mapa interactivo de Madrid con 39 zonas
- [x] Coloreado por clase social (sin filtros) y por compatibilidad (con filtros)
- [x] Panel lateral con detalle completo de cada distrito
- [x] Buscador de barrios con autocomplete y portal
- [x] Motor de matching con ponderación por preferencias
- [x] Rondas M-30 y M-40 superpuestas en el mapa
- [x] Tooltips en el mapa con precio y vibe
- [x] Integración con NewsAPI (opcional, con degradación elegante)
- [x] Leyenda dinámica (cambia según si hay filtros activos)
- [x] Contador de distritos compatibles en el header
- [x] Responsive: panel lateral a pantalla completa en móvil

### 🔄 Mejoras pendientes / roadmap

| Prioridad | Mejora |
|---|---|
| Alta | Integrar GeoJSON real de **barrios** (sub-distritos) para búsqueda más granular |
| Alta | Añadir filtro por precio en tiempo real sobre el mapa |
| Media | Datos reales de precios desde APIs públicas (Idealista API, SERPAVI) |
| Media | Datos de colegios desde el Portal de Datos Abiertos de Madrid |
| Media | Capa de estaciones de metro interactiva |
| Media | Proxy serverless para NewsAPI en producción |
| Baja | Modo comparación (seleccionar 2 distritos lado a lado) |
| Baja | Permalink con preferencias codificadas en la URL |
| Baja | PWA con soporte offline |

---

## 📐 Decisiones de diseño notables

### ¿Por qué datos estáticos en lugar de APIs externas?
El dataset de scores está hardcodeado en `districts.ts` para garantizar disponibilidad offline, velocidad y control editorial. Las APIs públicas de Madrid (datos.madrid.es, INE) se pueden integrar en el futuro para actualizar los datos automáticamente, pero arrancar con datos curados permite lanzar rápido.

### ¿Por qué Zustand y no Context API?
El estado global es simple (distrito seleccionado, preferencias, matches). Zustand evita el boilerplate de Context + useReducer y permite acceder al store desde cualquier componente sin prop drilling.

### ¿Por qué el wizard es un modal y no una página separada?
El mapa es el corazón de la app. El wizard es un "filtro inicial" que no merece una ruta propia. Al ser un modal, el usuario puede cerrarlo y explorar libremente sin preferencias cuando quiera.

### ¿Por qué el panel lateral hace slide-in en lugar de reemplazar el mapa?
En desktop, el panel coexiste con el mapa para que el usuario pueda ver geográficamente dónde está el distrito mientras lo explora. En móvil, el panel ocupa toda la pantalla para maximizar la legibilidad.

---

*Documentación generada el 25 de mayo de 2026.*
