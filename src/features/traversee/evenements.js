// Chronologie de la traversée, en secondes depuis le lancement. Fonction pure : testable sans horloge.
export const PHASES = [
  { phase: 'depart', debut: 0 },
  { phase: 'remous', debut: 15 },
  { phase: 'mer', debut: 19 },
  { phase: 'tunnel', debut: 40 },
  { phase: 'controle', debut: 80 },
  { phase: 'retour', debut: 110 },
  { phase: 'pause', debut: 125 },
]

export const REPOS = { phase: null, theme: 'clair', langue: 'fr', secousse: false }

export function etatA(secondes) {
  const { phase } = [...PHASES].reverse().find((p) => secondes >= p.debut) ?? PHASES[0]
  return {
    phase,
    theme: phase === 'tunnel' ? 'sombre' : 'clair',
    langue: phase === 'controle' ? 'en' : 'fr',
    secousse: phase === 'remous',
  }
}
