// Conditions de mer d'un spot : API (fonction serveur) puis repli figé hors-ligne (P3).
import fallback from '../../data/forecast.fallback.json'

export async function fetchConditions(spotId, fetchFn = fetch) {
  try {
    // 4 s max : en réseau très dégradé, mieux vaut la dernière valeur connue tout de suite qu'un écran qui attend.
    const r = await fetchFn(`/api/forecast?spot=${encodeURIComponent(spotId)}`, { signal: AbortSignal.timeout(4000) })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return { ...(await r.json()), repli: false }
  } catch {
    const f = fallback[spotId]
    return f ? { ...f, repli: true } : null
  }
}
