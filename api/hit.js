// Compteur de pages vues (Conforme by design) : reçoit { chemin }, incrémente, ne stocke rien d'autre.
import { enregistrer, upstashStore } from '../src/features/legal/audience.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return res.status(503).json({ error: 'mesure non configurée' })
  const chemin = typeof req.body?.chemin === 'string' ? req.body.chemin.slice(0, 64) : ''
  try {
    await enregistrer(chemin, upstashStore({ url, token }))
    return res.status(204).end()
  } catch {
    return res.status(502).json({ error: 'compteur indisponible' })
  }
}
