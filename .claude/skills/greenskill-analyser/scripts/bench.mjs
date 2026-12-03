// GreenSkill bench: runs the code before and after a fix on the same inputs, refuses to report a
// gain if the outputs differ, prints a Markdown table for the report. Usage:
//   node --expose-gc bench.mjs <case.mjs>
// case.mjs exports:
//   tailles: [1e3, 1e4, 1e5]          input sizes (realistic, x10, x100)
//   preparer(n) -> input               built fresh for each run, never timed
//   avant(input) -> result             code as found
//   apres(input) -> result             fixed code
//   repetitions?: 5                    runs per size (median is kept)
import { isDeepStrictEqual } from 'node:util';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const mediane = (t) => t.sort((a, b) => a - b)[t.length >> 1];
const gc = globalThis.gc ?? (() => {});

function mesurer(fn, preparer, n, reps) {
  const temps = [], pics = [];
  let resultat;
  for (let k = 0; k <= reps; k++) {
    const entree = preparer(n);
    gc();
    const tas0 = process.memoryUsage().heapUsed, t0 = performance.now();
    resultat = fn(entree);
    const dt = performance.now() - t0, tas = process.memoryUsage().heapUsed - tas0;
    if (k > 0) { temps.push(dt); pics.push(tas); } // run 0 is a warm-up for the JIT
  }
  return { ms: mediane(temps), mo: mediane(pics) / 1e6, resultat };
}

export async function bench(cas) {
  const reps = cas.repetitions ?? 5, lignes = [];
  for (const n of cas.tailles) {
    const a = mesurer(cas.avant, cas.preparer, n, reps), b = mesurer(cas.apres, cas.preparer, n, reps);
    const identique = isDeepStrictEqual(a.resultat, b.resultat);
    lignes.push({ n, avant: a, apres: b, identique });
    if (!identique) break; // a faster wrong answer is not a gain
  }
  return lignes;
}

const f = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

async function main() {
  const chemin = process.argv[2];
  if (!chemin) { console.error('usage: node --expose-gc bench.mjs <cas.mjs>'); process.exit(2); }
  const cas = await import(pathToFileURL(resolve(chemin)).href);
  if (!globalThis.gc) console.error('(sans --expose-gc : colonne mémoire indicative)');
  const lignes = await bench(cas);
  console.log('| Taille | Avant (ms) | Après (ms) | Facteur | Tas avant (Mo) | Tas après (Mo) | Sorties identiques |');
  console.log('|---|---|---|---|---|---|---|');
  for (const l of lignes)
    console.log(`| ${f(l.n)} | ${f(l.avant.ms)} | ${f(l.apres.ms)} | ×${f(l.avant.ms / l.apres.ms)} | ${f(l.avant.mo)} | ${f(l.apres.mo)} | ${l.identique ? 'oui' : '**NON : correction refusée**'} |`);
  if (lignes.some((l) => !l.identique)) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
