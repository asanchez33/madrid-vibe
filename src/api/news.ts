export interface NewsArticle {
  title: string
  description: string | null
  url: string
  source: string
  publishedAt: string
}

// En desarrollo: llama a NewsAPI directamente (free tier permite localhost).
// En producción: usa el proxy serverless /api/news para evitar CORS y ocultar la key.
const IS_PROD = import.meta.env.PROD
const DEV_API_KEY = import.meta.env.VITE_NEWS_API_KEY as string | undefined

// Caché en memoria: evita re-llamar a la API al volver a un barrio ya visitado.
// TTL de 30 min — suficiente para una sesión de uso normal sin agotar el plan gratuito.
const CACHE_TTL_MS = 30 * 60 * 1000
const newsCache = new Map<string, { articles: NewsArticle[]; ts: number }>()

export async function fetchDistrictNews(districtName: string): Promise<NewsArticle[]> {
  // Sin key en dev → no hay noticias
  if (!IS_PROD && !DEV_API_KEY) return []

  // Devolver caché si existe y no ha expirado
  const cached = newsCache.get(districtName)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.articles
  }

  let url: string

  if (IS_PROD) {
    // Producción: llama al proxy Vercel (API key queda en servidor)
    url = `/api/news?district=${encodeURIComponent(districtName)}`
  } else {
    // Desarrollo local: llama a NewsAPI directamente
    const oneMonthAgo = new Date()
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 28)
    const from = oneMonthAgo.toISOString().split('T')[0]
    const query = encodeURIComponent(`"${districtName}" Madrid barrio`)
    url = `https://newsapi.org/v2/everything?q=${query}&from=${from}&language=es&sortBy=publishedAt&pageSize=5&apiKey=${DEV_API_KEY}`
  }

  try {
    const res = await fetch(url)
    if (!res.ok) return []
    const data = await res.json()
    const articles = (data.articles ?? []).map((a: Record<string, unknown>) => ({
      title: a.title as string,
      description: (a.description as string | null) ?? null,
      url: a.url as string,
      source: (a.source as { name: string }).name,
      publishedAt: a.publishedAt as string,
    }))
    newsCache.set(districtName, { articles, ts: Date.now() })
    return articles
  } catch {
    return []
  }
}

export function formatNewsDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
