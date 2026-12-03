// Chronologie de la traversée (35 min réelles jouées en 5 min), en secondes depuis le lancement.
// Fonction pure : testable sans horloge. `reseau` : 'bon' | 'faible' | 'coupe' (simulé, voir reseau.js).
export const PHASES = [
  { phase: 'depart', debut: 0, emoji: '🚆', reseau: 'bon' },
  { phase: 'remous', debut: 12, emoji: '🌊', reseau: 'faible' },
  { phase: 'mer', debut: 17, emoji: '〰️', reseau: 'faible' },
  { phase: 'tunnel', debut: 30, emoji: '🌑', reseau: 'coupe' },
  { phase: 'controle', debut: 75, emoji: '🇬🇧', reseau: 'coupe' },
  { phase: 'retour', debut: 105, emoji: '🇫🇷', reseau: 'coupe' },
  { phase: 'pause', debut: 120, emoji: '🎲', reseau: 'coupe' },
  { phase: 'arrivee', debut: 300, emoji: '🏁', reseau: 'bon' },
]
export const DUREE = PHASES.at(-1).debut

export const REPOS = { phase: null, theme: 'clair', langue: 'fr', secousse: false, reseau: 'bon' }

export function etatA(secondes) {
  const { phase, reseau } = PHASES.findLast((p) => secondes >= p.debut) ?? PHASES[0]
  return {
    phase,
    reseau,
    theme: phase === 'tunnel' ? 'sombre' : 'clair',
    langue: phase === 'controle' ? 'en' : 'fr',
    secousse: phase === 'remous',
  }
}
