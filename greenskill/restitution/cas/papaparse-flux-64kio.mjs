// Motif recopié de PapaParse 5.x, papaparse.js:501-502 (ChunkStreamer.parseChunk), chemin pris
// quand on parse un flux Node avec seulement `complete` (ni `step` ni `chunk`) :
//   this._completeResults.data = this._completeResults.data.concat(results.data);
// Un flux fs lit par blocs de 64 Kio : ~2 600 lignes CSV courtes par bloc, un parseChunk par bloc.
// Usage : node --expose-gc .claude/skills/greenskill-analyser/scripts/bench.mjs greenskill/restitution/cas/papaparse-flux-64kio.mjs
const LIGNES_PAR_BLOC = 2600

export const tailles = [100_000, 1_000_000, 3_000_000]
export const repetitions = 3

export function preparer(n) {
  const blocs = []
  for (let i = 0; i < n; i += LIGNES_PAR_BLOC) {
    const data = []
    for (let j = i; j < Math.min(n, i + LIGNES_PAR_BLOC); j++) data.push({ id: String(j), spot: `spot${j % 7}`, hauteur: String((j % 30) / 10) })
    blocs.push({ data, errors: [], meta: { cursor: i * 25 } })
  }
  return blocs
}

export function avant(blocs) {
  const complet = { data: [], errors: [], meta: {} }
  for (const r of blocs) {
    complet.data = complet.data.concat(r.data)
    complet.errors = complet.errors.concat(r.errors)
    complet.meta = r.meta
  }
  return complet
}

export function apres(blocs) {
  const complet = { data: [], errors: [], meta: {} }
  for (const r of blocs) {
    for (const x of r.data) complet.data.push(x) // pas de push(...r.data) : dépasse la pile sur un gros bloc
    for (const e of r.errors) complet.errors.push(e)
    complet.meta = r.meta
  }
  return complet
}
