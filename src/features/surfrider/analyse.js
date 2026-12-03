// Logique pure de l'espace Surfrider et de Data Detective (P3).
import { dureeMinutes } from '../../contracts/session.js'

export const DUREE_MAX_MIN = 480 // au-delà de 8 h, une session de surf est jugée aberrante

export const REGLE =
  "Heures d'exposition = somme des durées (fin − début) de toutes les sessions du spot. " +
  'Le contrôle écarte une session en double (même spot, même surfeur, même début), dont la fin précède le début, ' +
  `ou qui dépasse ${DUREE_MAX_MIN / 60} h. Une session sans heure de début ou de fin n'est pas écartée : ` +
  'le calcul brut la compte 0 min, le contrôle lui attribue la durée médiane des sessions valides du spot.'

export const TYPES = {
  doublon: 'Doublon : même spot, même surfeur, même heure de début',
  manquante: 'Donnée manquante : heure de début ou de fin absente',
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
    else if (!s.debut || !s.fin || Number.isNaN(ms)) out.push({ id: s.id, type: 'manquante' })
    else if (!(ms > 0)) out.push({ id: s.id, type: 'fin_avant_debut' })
    else if (ms > DUREE_MAX_MIN * 60000) out.push({ id: s.id, type: 'duree_aberrante' })
    seen.add(key)
  }
  return out
}

const heures = (min) => Math.round((min / 60) * 10) / 10
// Le calcul naïf : fin − début tel quel (négatif compris), 0 quand une heure manque.
const brute = (s) => (s.debut && s.fin ? dureeMinutes(s) || 0 : 0)

// Résultat tel qu'un calcul naïf l'afficherait vs résultat estimé après correction.
export function exposition(sessions) {
  const type = new Map(findAnomalies(sessions).map((a) => [a.id, a.type]))
  const valides = sessions.filter((s) => !type.has(s.id)).map(brute).sort((a, b) => a - b)
  const medianeMin = valides.length ? valides[Math.floor((valides.length - 1) / 2)] : 0
  let initial = 0
  let corrige = 0
  let imputees = 0
  for (const s of sessions) {
    initial += brute(s)
    const t = type.get(s.id)
    if (!t) corrige += brute(s)
    else if (t === 'manquante') { corrige += medianeMin; imputees++ }
  }
  return { initialH: heures(initial), corrigeH: heures(corrige), ecartees: type.size - imputees, imputees, anomalies: type.size, medianeMin }
}

// Cas d'incohérence à rejouer : une session fabriquée à partir d'une session valide du spot.
const decale = (iso, h) => new Date(new Date(iso).getTime() + h * 3600000).toISOString()
export const CAS = {
  doublon: {
    titre: 'Session envoyée deux fois',
    recit: "Le réseau a coupé pendant l'envoi : le téléphone a renvoyé la même session, qui est comptée deux fois.",
    fabriquer: (s) => ({ ...s, id: 'rejeu-doublon' }),
  },
  manquante: {
    titre: 'Heure de fin perdue',
    recit: "L'application a été fermée dans l'eau : la session arrive sans heure de fin.",
    fabriquer: (s) => ({ ...s, id: 'rejeu-manquante', pseudo: 'rejeu', fin: null }),
  },
  fin_avant_debut: {
    titre: 'Horloge décalée',
    recit: "Le téléphone a changé d'heure pendant la session : la fin tombe une heure avant le début.",
    fabriquer: (s) => ({ ...s, id: 'rejeu-horloge', pseudo: 'rejeu', fin: decale(s.debut, -1) }),
  },
  duree_aberrante: {
    titre: 'Chrono jamais arrêté',
    recit: 'Le chrono est resté lancé toute la nuit : 14 h dans une eau à 14 °C.',
    fabriquer: (s) => ({ ...s, id: 'rejeu-chrono', pseudo: 'rejeu', fin: decale(s.debut, 14) }),
  },
}

export function injecter(sessions, cas) {
  const bad = new Set(findAnomalies(sessions).map((a) => a.id))
  // Modèle : une session valide qui n'a pas déjà de doublon, pour que le cas rejoué soit le seul en cause.
  const doublees = new Set(sessions.filter((s) => bad.has(s.id)).map((s) => `${s.pseudo}|${s.debut}`))
  const modele = sessions.find((s) => !bad.has(s.id) && !doublees.has(`${s.pseudo}|${s.debut}`))
  return modele ? [...sessions, CAS[cas].fabriquer(modele)] : sessions
}

// Empreinte FNV-1a : reconnaît une version des données (ce n'est pas un sceau cryptographique).
export function empreinte(sessions) {
  let h = 0x811c9dc5
  for (const c of JSON.stringify(sessions.map((s) => [s.id, s.pseudo, s.debut, s.fin]))) {
    h = Math.imul(h ^ c.charCodeAt(0), 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

// La décision qui s'applique au chiffre : la dernière prise sur exactement ces données.
export const decisionEnVigueur = (journal, spot, emp) =>
  journal.findLast((d) => d.spot === spot && d.empreinte === emp && !d.cas)

export function resumeParSpot(sessions) {
  const bySpot = new Map()
  for (const s of sessions) {
    if (!bySpot.has(s.spot)) bySpot.set(s.spot, [])
    bySpot.get(s.spot).push(s)
  }
  return [...bySpot].map(([spot, list]) => {
    const e = exposition(list)
    return {
      spot, sessions: list.length, heures: e.corrigeH, heuresBrutes: e.initialH,
      ecartees: e.ecartees, anomalies: e.anomalies, empreinte: empreinte(list),
    }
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
