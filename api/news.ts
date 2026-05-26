// Vercel Serverless Function — proxy para NewsAPI
// Evita exponer la API key en el cliente y resuelve las restricciones CORS
// del plan gratuito de NewsAPI (solo permite localhost en el frontend).
//
// Variables de entorno requeridas en Vercel:
//   NEWS_API_KEY=<tu key>  (sin prefijo VITE_, es solo servidor)

import type { VercelRequest, VercelResponse } from '@vercel/node'

const API_KEY = process.env.NEWS_API_KEY

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Solo GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const district = req.query.district as string | undefined
  if (!district || district.trim() === '') {
    return res.status(400).json({ error: 'Missing district parameter' })
  }

  if (!API_KEY) {
    return res.status(500).json({ error: 'NEWS_API_KEY not configured' })
  }

  const oneMonthAgo = new Date()
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 28)
  const from = oneMonthAgo.toISOString().split('T')[0]

  const query = encodeURIComponent(`"${district.trim()}" Madrid barrio`)
  const url = `https://newsapi.org/v2/everything?q=${query}&from=${from}&language=es&sortBy=publishedAt&pageSize=5&apiKey=${API_KEY}`

  try {
    const upstream = await fetch(url)
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'NewsAPI error' })
    }
    const data = await upstream.json()

    // Cache en el edge durante 30 min para no agotar la cuota
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600')
    res.setHeader('Access-Control-Allow-Origin', '*')

    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: (err as Error).message })
  }
}
