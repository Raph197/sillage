// Mesure d'audience maison (P5) : un compteur par page et par jour. Pas de cookie, pas d'identifiant,
// pas d'adresse IP ni de user-agent stockés. Logique pure, branchée sur un « store » (Upstash en production).
export const CHEMINS = ['/', '/session', '/debrief', '/affiche', '/surfrider', '/sonde', '/traversee', '/mentions', '/confidentialite', '/stats', '/coulisses']

// Liste fermée : un chemin inconnu (ou une tentative d'injection) est compté comme « /autre ».
export const normaliserChemin = (c) => (CHEMINS.includes(c) ? c : '/autre')

const jour = (d) => d.toISOString().slice(0, 10)

// Compteurs du jour supprimés après 25 mois (durée maximale retenue par la CNIL pour la mesure d'audience exemptée).
export const DUREE_JOUR_S = 25 * 31 * 24 * 3600

export async function enregistrer(chemin, store, maintenant = new Date()) {
  const c = normaliserChemin(chemin)
  await Promise.all([store.incr(`hits:total:${c}`), store.incr(`hits:jour:${jour(maintenant)}`, DUREE_JOUR_S)])
}

export async function lireStats(store, maintenant = new Date()) {
  const chemins = [...CHEMINS, '/autre']
  const valeurs = await store.mget([...chemins.map((c) => `hits:total:${c}`), `hits:jour:${jour(maintenant)}`])
  const parChemin = Object.fromEntries(chemins.map((c, k) => [c, Number(valeurs[k]) || 0]))
  return {
    total: Object.values(parChemin).reduce((a, b) => a + b, 0),
    aujourdhui: Number(valeurs.at(-1)) || 0,
    parChemin,
  }
}

export function memoireStore() {
  const m = new Map()
  return {
    incr: async (k) => m.set(k, (m.get(k) ?? 0) + 1),
    mget: async (ks) => ks.map((k) => m.get(k) ?? null),
  }
}

// Upstash Redis via son API REST (pas de dépendance). Réponse du pipeline : [{ result }, …].
export function upstashStore({ url, token }, fetchFn = fetch) {
  const pipeline = async (commandes) => {
    const r = await fetchFn(`${url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commandes),
      signal: AbortSignal.timeout(4000),
    })
    if (!r.ok) throw new Error(`upstash ${r.status}`)
    return r.json()
  }
  return {
    incr: (k, ttl) => pipeline(ttl ? [['INCR', k], ['EXPIRE', k, ttl]] : [['INCR', k]]),
    mget: async (ks) => (await pipeline([['MGET', ...ks]]))[0].result,
  }
}

// Côté navigateur : un envoi par page vue, sans cookie, sans référent.
export function envoyerVisite(chemin, fetchFn = fetch) {
  return fetchFn('/api/hit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chemin }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
  }).catch(() => {})
}
