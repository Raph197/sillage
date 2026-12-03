// Logique pure de l'espace Surfrider et de Data Detective (P3).
import { dureeMinutes } from '../../contracts/session.js'

export const DUREE_MAX_MIN = 480 // au-delà de 8 h, une session de surf est jugée aberrante

export const REGLE =
  "Heures d'exposition = somme des durées (fin − début) de toutes les sessions du spot. " +
  'Une session est écartée du chiffre corrigé si elle est un doublon (même spot, même surfeur, même début), ' +
  `si sa fin précède son début, ou si elle dépasse ${DUREE_MAX_MIN / 60} h.`

export const TYPES = {
  doublon: 'Doublon : même spot, même surfeur, même heure de début',
  fin_avant_debut: 'Fin avant le début',
  duree_aberrante: `Durée aberrante (plus de ${DUREE_MAX_MIN / 60} h)`,
}

// Retourne [{ id, type }] ; le premier exemplaire d'un doublon est conservé.
export function findAnomalies(sessions) {
  const seen = new Set()
  const out = []
  for (const s of sessions) {
    const key = `${s.spot}|${s.pseudo}|${s.debut}`
    // Comparaison en millisecondes : une session de quelques secondes n'est pas une anomalie.
    const ms = new Date(s.fin) - new Date(s.debut)
    if (seen.has(key)) out.push({ id: s.id, type: 'doublon' })
    else if (!(ms > 0)) out.push({ id: s.id, type: 'fin_avant_debut' })
    else if (ms > DUREE_MAX_MIN * 60000) out.push({ id: s.id, type: 'duree_aberrante' })
    seen.add(key)
  }
  return out
}

const heures = (min) => Math.round((min / 60) * 10) / 10

// Résultat tel qu'un calcul naïf l'afficherait vs résultat corrigé.
export function exposition(sessions) {
  const bad = new Set(findAnomalies(sessions).map((a) => a.id))
  let initial = 0
  let corrige = 0
  for (const s of sessions) {
    const d = dureeMinutes(s)
    initial += d
    if (!bad.has(s.id)) corrige += d
  }
  return { initialH: heures(initial), corrigeH: heures(corrige), ecartees: bad.size }
}

export function resumeParSpot(sessions) {
  const bySpot = new Map()
  for (const s of sessions) {
    if (!bySpot.has(s.spot)) bySpot.set(s.spot, [])
    bySpot.get(s.spot).push(s)
  }
  return [...bySpot].map(([spot, list]) => {
    const e = exposition(list)
    return { spot, sessions: list.length, heures: e.corrigeH, heuresBrutes: e.initialH, ecartees: e.ecartees }
  })
}

// Échappe un champ CSV : guillemets si ; " ou saut de ligne, et neutralise les formules (= + - @) pour Excel.
export function csvField(value) {
  let v = String(value ?? '')
  if (/^[=+\-@]/.test(v)) v = `'${v}`
  return /[;"\r\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v
}

export function toCsv(sessions) {
  const head = 'id;ville;spot;pseudo;debut;fin;duree_min;observations;produits;synthetique'
  const rows = sessions.map((s) =>
    [s.id, s.ville, s.spot, s.pseudo, s.debut, s.fin, dureeMinutes(s), s.observations.join('|'), s.produits.join('|'), s.synthetique]
      .map(csvField)
      .join(';'),
  )
  return [head, ...rows].join('\n')
}
