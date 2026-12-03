// Réseau simulé pendant la traversée : enveloppe fetch pour que toute l'appli vive la coupure,
// sans ouvrir les outils de développement. 'coupe' échoue comme un vrai réseau absent ;
// 'faible' ajoute une latence (les appels qui ont un délai max passent alors en repli).
export const LATENCE_FAIBLE = 6000

export function fetchSimule(fetchReel, reseau, latence = LATENCE_FAIBLE) {
  if (reseau === 'bon') return fetchReel
  if (reseau === 'coupe') return () => Promise.reject(new TypeError('Réseau coupé (traversée simulée)'))
  return (input, init) =>
    new Promise((ok, ko) => {
      const signal = init?.signal
      if (signal?.aborted) return ko(signal.reason)
      const t = setTimeout(() => fetchReel(input, init).then(ok, ko), latence)
      signal?.addEventListener('abort', () => { clearTimeout(t); ko(signal.reason) }, { once: true })
    })
}

// Réseau réel : hors ligne, ou connexion très lente signalée par le navigateur (Chrome, Edge, Android).
export function reseauReel(nav = navigator) {
  if (!nav.onLine) return 'coupe'
  const type = nav.connection?.effectiveType
  return type === 'slow-2g' || type === '2g' ? 'faible' : 'bon'
}
