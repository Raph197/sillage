// Génération pure et déterministe de l'affiche : mêmes sessions → même dessin.
export const LARGEUR = 400
export const HAUTEUR = 560
const MAX_TRAITS = 48

// Hash de texte → nombre entre 0 et 1 (FNV-1a).
function aleatoire(texte, graine = 0) {
  let h = 2166136261 ^ graine
  for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return ((h >>> 0) % 10000) / 10000
}

const minutes = (s) => (new Date(s.fin) - new Date(s.debut)) / 60000

// Un trait par session valide : position verticale = date, longueur = durée,
// encre = bleu ou corail selon le spot. Les sessions invalides sont ignorées.
export function genererAffiche(sessions) {
  const valides = sessions
    .filter((s) => minutes(s) > 0)
    .sort((a, b) => new Date(a.debut) - new Date(b.debut))
  const retenues = valides.slice(-MAX_TRAITS)
  const t0 = retenues.length ? new Date(retenues[0].debut).getTime() : 0
  const t1 = retenues.length ? new Date(retenues.at(-1).debut).getTime() : 1
  const traits = retenues.map((s) => {
    const rel = t1 === t0 ? 0.5 : (new Date(s.debut).getTime() - t0) / (t1 - t0)
    const y = 50 + rel * (HAUTEUR - 100)
    const longueur = Math.min(1, minutes(s) / 180)
    const x0 = 30 + aleatoire(s.id, 1) * (LARGEUR - 60) * (1 - longueur * 0.6)
    const x1 = x0 + 40 + longueur * (LARGEUR - 100)
    const amp = 6 + aleatoire(s.id, 2) * 22
    const xm = (x0 + Math.min(x1, LARGEUR - 30)) / 2
    const fin = Math.min(x1, LARGEUR - 30)
    return {
      id: s.id,
      d: `M${x0.toFixed(1)} ${y.toFixed(1)} Q${xm.toFixed(1)} ${(y - amp).toFixed(1)} ${fin.toFixed(1)} ${y.toFixed(1)}`,
      encre: aleatoire(s.id, 3) > 0.5 ? 'corail' : 'bleue',
      epaisseur: 3 + longueur * 9,
    }
  })
  const heures = Math.round((retenues.reduce((n, s) => n + minutes(s), 0) / 60) * 10) / 10
  const spots = [...new Set(retenues.map((s) => s.spot))]
  return { traits, heures, sessions: retenues.length, saison: saison(retenues.at(-1)?.debut), spots }
}

const SAISONS = ['Hiver', 'Hiver', 'Printemps', 'Printemps', 'Printemps', 'Été', 'Été', 'Été', 'Automne', 'Automne', 'Automne', 'Hiver']

// Saison de la dernière session (mois UTC) ; l'hiver s'étale sur deux années (« Hiver 2026-2027 »).
export function saison(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const m = d.getUTCMonth()
  const a = d.getUTCFullYear()
  if (m === 11) return `Hiver ${a}-${a + 1}`
  if (m < 2) return `Hiver ${a - 1}-${a}`
  return `${SAISONS[m]} ${a}`
}
