// Simulation déterministe de la bouée « Veilleuse » : mêmes paramètres → même courbe.
// Une valeur = cycle de marée + cycle du jour + dérive lente + bruit + pics de ruissellement.
export const SONDE = {
  capteur: 'veilleuse-la-torche',
  nom: 'Veilleuse de La Torche',
  mesure: "Turbidité de l'eau",
  unite: 'NTU',
  spotId: 'torche',
  seuilDefaut: 25,
  minutesParReleve: 10,
  graine: 7,
}

// Hachage de (graine, entier) → nombre entre 0 et 1.
function alea(graine, n) {
  let h = Math.imul(graine ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(n + 1, 0xc2b2ae35)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

// Dérive lente : interpolation entre points aléatoires espacés de 18 relevés.
function derive(graine, i) {
  const k = Math.floor(i / 18)
  const f = (i % 18) / 18
  const lisse = f * f * (3 - 2 * f)
  return alea(graine, k) * (1 - lisse) + alea(graine, k + 1) * lisse
}

// Pics naturels (pluie) : un tous les ~260 relevés, d'amplitude variable.
export function picsNaturels(graine, jusqua) {
  const pics = []
  for (let k = 0; 120 + k * 260 <= jusqua; k++) {
    pics.push({ i0: 120 + k * 260 + Math.floor(alea(graine, 1000 + k) * 60), amp: 12 + alea(graine, 2000 + k) * 14 })
  }
  return pics
}

// `pics` = pics supplémentaires (ex. dépassement simulé) : { i0, amp }.
export function valeurA(i, { graine = SONDE.graine, pics = [] } = {}) {
  const maree = 2.2 * Math.sin((2 * Math.PI * i) / 74.5)
  const jour = 1.5 * Math.sin((2 * Math.PI * i) / 144 + 1)
  const bruit = (alea(graine, i) - 0.5) * 1.2
  let v = 7 + derive(graine, i) * 4 + maree + jour + bruit
  for (const p of [...picsNaturels(graine, i), ...pics]) {
    // `immediat` : pic provoqué par l'utilisateur, plein dès le premier relevé et plus lent à retomber.
    if (i >= p.i0) v += p.amp * Math.exp(-(i - p.i0) / (p.immediat ? 12 : 6)) * (p.immediat ? 1 : Math.min(1, (i - p.i0 + 1) / 2))
  }
  return Math.round(Math.max(0, v) * 10) / 10
}

export const serie = (finI, n, opts) => Array.from({ length: n }, (_, k) => valeurA(finI - n + 1 + k, opts))

export const HORAIRE_ORIGINE = Date.UTC(2026, 9, 1) // relevé 0 = 1er octobre 2026, 00:00 UTC
export const heureReleve = (i) => new Date(HORAIRE_ORIGINE + i * SONDE.minutesParReleve * 60000).toISOString()
