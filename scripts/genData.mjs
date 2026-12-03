// Génère src/data/sessions.seed.json (déterministe) et forecast.fallback.json (valeurs actuelles).
// Usage : node scripts/genData.mjs   — Données SYNTHÉTIQUES, étiquetées comme telles.
import { readFileSync, writeFileSync } from 'node:fs'

const spots = JSON.parse(readFileSync('src/data/spots.json', 'utf8'))
let seed = 42
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const pick = (a) => a[Math.floor(rnd() * a.length)]
const pseudos = ['kai', 'maëlle', 'tom', 'noé', 'iris', 'lou', 'yann', 'élise', 'rafa', 'jade', 'milo', 'sana']
const OBS = ['dechets', 'mousse', 'odeur', 'couleur']
const PROD = ['creme_solaire', 'parfum_deodorant', 'creme_hydratante', 'cigarette']

const sessions = []
const base = Date.parse('2026-10-01T06:00:00Z')
for (let i = 0; i < 150; i++) {
  const spot = pick(spots)
  const debut = new Date(base + Math.floor(rnd() * 60) * 86400000 + Math.floor(rnd() * 8) * 3600000)
  const fin = new Date(debut.getTime() + (45 + Math.floor(rnd() * 105)) * 60000)
  sessions.push({
    id: `seed-${String(i).padStart(3, '0')}`,
    ville: spot.ville, spot: spot.nom, pseudo: pick(pseudos),
    debut: debut.toISOString(), fin: fin.toISOString(),
    frequentation: { baigneurs: Math.floor(rnd() * 8), pratiquants: 3 + Math.floor(rnd() * 25), bateauxPeche: Math.floor(rnd() * 3), bateauxLoisir: Math.floor(rnd() * 3), bateauxVoile: Math.floor(rnd() * 2) },
    observations: OBS.filter(() => rnd() < 0.22),
    produits: PROD.filter(() => rnd() < 0.3),
    synthetique: true,
  })
}
// Anomalies volontaires, toutes sur La Torche (spot de démonstration Data Detective).
const torche = sessions.filter((s) => s.spot === 'La Torche')
const dup = (s, n) => ({ ...s, id: `seed-dup-${n}` })
sessions.push(dup(torche[0], 1), dup(torche[1], 2)) // doublons exacts (même surfeur, même heure)
const bad = (n, s) => ({ ...s, id: `seed-bad-${n}`, debut: s.fin, fin: s.debut }) // fin avant début
sessions.push(bad(1, torche[2]), bad(2, torche[3]))
const long = { ...torche[4], id: 'seed-long-1', pseudo: 'invité' } // pseudo distinct : pas un doublon
long.fin = new Date(Date.parse(long.debut) + 14 * 3600000).toISOString() // 14 h : aberrant
sessions.push(long)
writeFileSync('src/data/sessions.seed.json', JSON.stringify(sessions, null, 1))

const fb = {}
for (const s of spots) {
  try {
    const r = await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${s.lat}&longitude=${s.lon}&current=wave_height,wave_period,wave_direction,sea_level_height_msl&timezone=UTC`)
    const j = await r.json()
    fb[s.id] = { ...j.current, source: 'open-meteo (repli figé)' }
  } catch (e) { console.warn(s.id, e.message) }
}
writeFileSync('src/data/forecast.fallback.json', JSON.stringify(fb, null, 1))
console.log(sessions.length, 'sessions;', Object.keys(fb).length, 'prévisions de repli')
