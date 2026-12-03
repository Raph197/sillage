// Motif recopié de papaparse.js ChunkStreamer.parseChunk (L501-502) : accumulation des lots
// quand ni step ni chunk ne sont fournis (Papa.parse(fichier, { complete })).
// Lot = Papa.LocalChunkSize (10 Mo) ≈ 100 000 lignes de ~100 octets.
const LIGNES_PAR_LOT = 1e5;
export const tailles = [1e6, 1e7]; // 100 Mo (10 lots), 1 Go (100 lots) ; ×100 (10 Go) hors mémoire
export const repetitions = 3;
const ligne = ['a', 'b', 'c'];
export function preparer(n) {
  const lots = [];
  for (let r = 0; r < n; r += LIGNES_PAR_LOT) {
    const data = new Array(LIGNES_PAR_LOT);
    for (let i = 0; i < LIGNES_PAR_LOT; i++) data[i] = ligne;
    lots.push({ data, errors: r % 3e5 === 0 ? [{ row: r }] : [], meta: { cursor: r } });
  }
  return lots;
}
export function avant(lots) {
  const c = { data: [], errors: [], meta: {} };
  for (const results of lots) {
    c.data = c.data.concat(results.data);
    c.errors = c.errors.concat(results.errors);
    c.meta = results.meta;
  }
  return c;
}
export function apres(lots) {
  const c = { data: [], errors: [], meta: {} };
  for (const results of lots) {
    var data = c.data, errors = c.errors, i;
    for (i = 0; i < results.data.length; i++) data.push(results.data[i]);
    for (i = 0; i < results.errors.length; i++) errors.push(results.errors[i]);
    c.meta = results.meta;
  }
  return c;
}
