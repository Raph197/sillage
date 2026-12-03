// GreenSkill pre-scan: lists the lines that match an over-consumption pattern, so Claude reads
// only those regions instead of whole files. Zero dependencies. Usage:
//   node scan.mjs <file-or-folder> [--tests] [--json]
// A hit is a CANDIDATE, never a verdict: Claude must read the code and qualify it.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const LANG = { '.js': 'js', '.jsx': 'js', '.mjs': 'js', '.cjs': 'js', '.ts': 'js', '.tsx': 'js', '.cs': 'cs', '.java': 'java', '.py': 'py' };
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', 'vendor', 'bin', 'obj', '__pycache__', '.venv', 'venv', '.next']);
const TEST_DIRS = /^(tests?|__tests__|spec|specs|benchmark|benchmarks|docs?|examples?)$/i;
const FENETRE = 15; // lines Claude reads around each hit

// `boucle: true` = only reported inside a loop (or a per-element callback). Messages stay short: the
// rule id points to references/regles.md, which holds the why, the fix and when NOT to fix.
const REGLES = [
  { id: 'M4', langs: ['js'], re: /\b([\w.]+)\s*=\s*\1\.concat\(/, msg: 'accumulation par concat réassigné : recopie tout à chaque appel' },
  { id: 'M4', langs: ['js'], re: /\b([\w.]+)\s*=\s*\[\s*\.\.\.\1\b/, msg: 'accumulation par spread réassigné : recopie tout à chaque appel' },
  { id: 'M4', langs: ['js'], boucle: true, re: /\[\s*\.\.\.\w+\s*,|\{\s*\.\.\.\w+\s*,\s*\[/, msg: 'accumulateur recopié à chaque tour (spread dans une boucle / un reduce)' },
  { id: 'C1', langs: ['js'], boucle: true, re: /\.(find|findIndex|filter|includes|indexOf|lastIndexOf|some)\(/, msg: 'recherche linéaire dans une boucle : O(n²) si la collection est grande' },
  { id: 'C1', langs: ['cs'], boucle: true, re: /\.(Contains|IndexOf|Find|FirstOrDefault|Where|Any)\(/, msg: 'recherche linéaire dans une boucle' },
  { id: 'C1', langs: ['java'], boucle: true, re: /\.(contains|indexOf|stream\(\)\.filter)\(/, msg: 'recherche linéaire dans une boucle' },
  { id: 'C1', langs: ['py'], boucle: true, re: /\bif\b.*\bnot in\b|\bif\b.*\bin\s+\w+\s*:/, msg: 'test d’appartenance dans une boucle (liste ?)' },
  { id: 'C4', langs: ['js'], re: /JSON\.parse\(\s*JSON\.stringify/, msg: 'copie profonde par JSON' },
  { id: 'C4', langs: ['js'], boucle: true, re: /new RegExp\(/, msg: 'expression régulière reconstruite à chaque tour' },
  { id: 'C4', langs: ['cs'], boucle: true, re: /new Regex\(/, msg: 'Regex reconstruite à chaque tour' },
  { id: 'C4', langs: ['java'], boucle: true, re: /Pattern\.compile\(|\.(matches|replaceAll|replaceFirst)\(/, msg: 'regex recompilée à chaque tour' },
  { id: 'C4', langs: ['py'], boucle: true, re: /\bre\.compile\(/, msg: 're.compile dans une boucle' },
  { id: 'C6', langs: ['js'], boucle: true, re: /\.(shift|unshift)\(|\.splice\(\s*0\s*,/, msg: 'retrait/ajout en tête de tableau dans une boucle : O(n) par tour' },
  { id: 'C7', langs: ['cs'], re: /\.Count\(\)\s*(>|!=|==)\s*0/, msg: 'Count() parcourt tout pour tester la présence : Any()' },
  { id: 'C8', langs: ['cs'], boucle: true, re: /\.(ToList|ToArray)\(\)/, msg: 'matérialisation d’une collection à chaque tour' },
  { id: 'S1', langs: ['cs', 'java'], boucle: true, re: /\b\w+\s*\+=\s*("|\w+\s*\+\s*"|\w+\.)/, msg: 'concaténation de chaîne dans une boucle : StringBuilder' },
  { id: 'S1', langs: ['py'], boucle: true, re: /\b\w+\s*\+=\s*(f?["']|str\()/, msg: 'concaténation de chaîne dans une boucle : "".join (mesurer : CPython optimise parfois)' },
  { id: 'S1', langs: ['js'], boucle: true, re: /\b\w+\s*\+=\s*['"`]/, msg: 'concaténation dans une boucle (JS : souvent optimisée par le moteur, mesurer avant de toucher)' },
  { id: 'E2', langs: ['js'], boucle: true, re: /(^|[^\w])await\s+(?!Promise\.all)|\bfetch\(|axios\.\w+\(/, msg: 'appel asynchrone / réseau dans une boucle (N+1)' },
  { id: 'E2', langs: ['cs'], boucle: true, re: /\bawait\b|\.Result\b|SaveChanges\(|ExecuteReader\(|GetAsync\(/, msg: 'appel E/S dans une boucle (N+1)' },
  { id: 'E2', langs: ['java'], boucle: true, re: /executeQuery\(|executeUpdate\(|\.(findById|getOne|save)\(|\.send\(/, msg: 'appel E/S dans une boucle (N+1)' },
  { id: 'E2', langs: ['py'], boucle: true, re: /requests\.\w+\(|\.objects\.(get|filter)\(|\.execute\(|\bopen\(/, msg: 'appel E/S dans une boucle (N+1)' },
  { id: 'E3', langs: ['js'], boucle: true, re: /(local|session)Storage\.getItem/, msg: 'lecture de stockage synchrone dans une boucle' },
  { id: 'E1', langs: ['js'], re: /\bfetch\(|axios\.\w+\(/, msg: 'requête réseau : vérifier cache, relances d’effet et annulation' },
  { id: 'C5', langs: ['js'], re: /\bsetInterval\(/, msg: 'minuterie : vérifier fréquence, arrêt onglet caché, état porté par un gros parent (C3)' },
  { id: 'E7', langs: ['cs'], re: /new HttpClient\(/, msg: 'HttpClient créé à la volée : connexions non réutilisées' },
];
const OUVRE_BOUCLE = /\b(for|while|foreach)\s*\(|\bdo\s*\{|\.(forEach|map|flatMap|reduce|filter|some|every|find|findIndex)\(\s*(async\s*)?(\(|\w+\s*=>|function)/;

function enleverChaines(l) { return l.replace(/\\./g, '').replace(/'[^']*'|"[^"]*"|`[^`]*`/g, '""'); }

// shortcut: braces in multi-line strings or regex literals can skew loop depth; good enough for a
// candidate list, switch to a real parser (acorn, Roslyn) if false positives become a problem.
export function scanText(texte, lang) {
  const lignes = texte.split(/\r?\n/), hits = [];
  const regles = REGLES.filter(r => r.langs.includes(lang));
  let prof = 0, pile = [], suivanteDansBoucle = false, suivante = false;
  const pyPile = [];
  lignes.forEach((brute, i) => {
    const l = brute.trim();
    if (!l || /^(\/\/|\*|\/\*|#)/.test(l)) return;
    let dansBoucle;
    if (lang === 'py') {
      const indent = brute.search(/\S/);
      while (pyPile.length && indent <= pyPile.at(-1)) pyPile.pop();
      dansBoucle = pyPile.length > 0;
      if (/^(for|while)\b.*:\s*(#.*)?$/.test(l)) pyPile.push(indent);
    } else {
      const ouvre = OUVRE_BOUCLE.test(l);
      dansBoucle = pile.length > 0 || suivanteDansBoucle || ouvre;
      suivante = suivanteDansBoucle; suivanteDansBoucle = false;
      const sansChaines = enleverChaines(l), avant = prof;
      for (const c of sansChaines) { if (c === '{') prof++; else if (c === '}') prof--; }
      if (ouvre && prof > avant) pile.push(avant);             // loop body opens a block
      else if (ouvre && /\)\s*$/.test(sansChaines)) suivanteDansBoucle = true; // `for (...)` + one statement
      while (pile.length && prof <= pile.at(-1)) pile.pop();
    }
    // on the line that opens a loop, only the callback / body part runs once per element
    const m = OUVRE_BOUCLE.exec(l), corps = m && pile.length === 0 && !suivante ? l.slice(m.index + m[0].length) : l;
    for (const r of regles) {
      if (r.boucle && !dansBoucle) continue;
      if (r.re.test(r.boucle ? corps : l)) { hits.push({ id: r.id, ligne: i + 1, boucle: dansBoucle, msg: r.msg, code: l.slice(0, 110) }); break; }
    }
  });
  // M1: listeners / timers added without any matching removal in the same file
  if (lang === 'js') for (const [ajout, retrait] of [['setInterval', 'clearInterval'], ['addEventListener', 'removeEventListener']]) {
    const n = (texte.match(new RegExp(`\\b${ajout}\\(`, 'g')) || []).length;
    if (n > (texte.match(new RegExp(`\\b${retrait}\\(`, 'g')) || []).length)
      lignes.forEach((l, i) => { if (l.includes(`${ajout}(`) && !l.includes('once: true')) hits.push({ id: 'M1', ligne: i + 1, boucle: false, msg: `${ajout} sans ${retrait} correspondant dans le fichier`, code: l.trim().slice(0, 110) }); });
  }
  return hits.sort((a, b) => a.ligne - b.ligne);
}

function fichiers(cible, tests) {
  const st = statSync(cible);
  if (st.isFile()) return [cible];
  return readdirSync(cible).flatMap(nom => {
    const p = join(cible, nom);
    if (statSync(p).isDirectory()) return SKIP_DIRS.has(nom) || (!tests && TEST_DIRS.test(nom)) || nom.startsWith('.') ? [] : fichiers(p, tests);
    if (!LANG[extname(nom)] || /\.min\.|\.d\.ts$|\.bundle\./.test(nom) || (!tests && /\.(test|spec)\./.test(nom))) return [];
    return statSync(p).size > 1_000_000 ? [] : [p];
  });
}

const tokens = s => Math.round(s.length / 4); // usual rough ratio for code; enough for an order of magnitude

function main() {
  const args = process.argv.slice(2);
  const cible = args.find(a => !a.startsWith('--'));
  if (!cible) { console.error('usage: node scan.mjs <fichier-ou-dossier> [--tests] [--json]'); process.exit(2); }
  const liste = fichiers(cible, args.includes('--tests'));
  let total = 0, cible_tok = 0, nbLignes = 0;
  const resultats = [];
  for (const f of liste) {
    const texte = readFileSync(f, 'utf8'), lignes = texte.split(/\r?\n/);
    total += tokens(texte); nbLignes += lignes.length;
    const hits = scanText(texte, LANG[extname(f)]);
    if (!hits.length) continue;
    const garde = new Set();
    for (const h of hits) for (let k = Math.max(0, h.ligne - 1 - FENETRE); k < Math.min(lignes.length, h.ligne + FENETRE); k++) garde.add(k);
    cible_tok += tokens([...garde].map(k => lignes[k]).join('\n'));
    resultats.push({ fichier: relative(process.cwd(), f).replaceAll('\\', '/'), hits });
  }
  if (args.includes('--json')) { console.log(JSON.stringify({ fichiers: liste.length, lignes: nbLignes, resultats, tokensTout: total, tokensCible: cible_tok })); return; }
  const n = resultats.reduce((s, r) => s + r.hits.length, 0);
  console.log(`GreenSkill scan : ${liste.length} fichiers, ${nbLignes} lignes, ${n} candidats.`);
  for (const r of resultats) {
    console.log(`\n${r.fichier}`);
    for (const h of r.hits) console.log(`  ${h.id} L${h.ligne}${h.boucle ? ' [boucle]' : ''} ${h.msg}\n      ${h.code}`);
  }
  console.log(`\nLecture : tout lire ≈ ${total} tokens ; lire les zones signalées (±${FENETRE} lignes) ≈ ${cible_tok} tokens.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
