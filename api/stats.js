// Statistiques d'audience en lecture libre (le jury de Conforme by design doit pouvoir les consulter).
import { lireStats, upstashStore } from '../src/features/legal/audience.js'

export default async function handler(req, res) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return res.status(503).json({ error: 'mesure non configurée' })
  try {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json(await lireStats(upstashStore({ url, token })))
  } catch {
    return res.status(502).json({ error: 'compteur indisponible' })
  }
}
