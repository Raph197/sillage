// Logique pure du chrono : le temps vient de l'heure de début, pas d'un compteur,
// donc il reste juste après un rechargement ou un onglet en veille.
export function secondesEcoulees(debutIso, maintenant = Date.now()) {
  return Math.max(0, Math.floor((maintenant - new Date(debutIso).getTime()) / 1000))
}

export function formatChrono(secondes) {
  const h = Math.floor(secondes / 3600)
  const m = Math.floor((secondes % 3600) / 60)
  const s = secondes % 60
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}

// Libellés (fr/en) : clés freq.*, obs.*, prod.* de src/i18n. Ordre d'affichage des compteurs de fréquentation :
export const FREQUENTATION = ['baigneurs', 'pratiquants', 'bateauxPeche', 'bateauxLoisir', 'bateauxVoile']
