// Fonction serveur Vercel : proxy d'Open-Meteo Marine (l'IP du visiteur n'est pas transmise au tiers).
import spots from '../src/data/spots.json' with { type: 'json' }

export default async function handler(req, res) {
  const spot = spots.find((s) => s.id === req.query.spot) // liste fermée : pas de coordonnées libres
  if (!spot) return res.status(400).json({ error: 'spot inconnu' })
  try {
    const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${spot.lat}&longitude=${spot.lon}&current=wave_height,wave_period,wave_direction,sea_level_height_msl&timezone=UTC`
    const r = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!r.ok) throw new Error(`open-meteo ${r.status}`)
    const { current } = await r.json()
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600')
    return res.status(200).json({ ...current, source: 'open-meteo' })
  } catch {
    return res.status(502).json({ error: 'prévisions indisponibles' })
  }
}
