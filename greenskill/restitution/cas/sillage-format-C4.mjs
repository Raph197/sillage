// C4 : formatLocal (src/features/surfrider/format.js). Avant = copie du fichier d'origine, après = fichier corrigé.
// Taille = nombre d'appels : 1 000 ≈ une dizaine de minutes de page Sonde (20 lignes de journal / 2 s)
// ou une quarantaine de frappes dans le motif de Data Detective (≈ 26 dates par rendu).
import seed from '../../../src/data/sessions.seed.json' with { type: 'json' }
import { formatLocal as avantF } from './sillage-format-avant.js'
import { formatLocal as apresF } from '../../../src/features/surfrider/format.js'

export const tailles = [1_000, 10_000, 100_000]
// Cas limites inclus : date invalide, undefined, null, heure d'été/hiver, suffixe Z ajouté comme dans Conditions.jsx.
const bords = ['pas une date', undefined, null, '2026-10-25T00:30:00Z', '2026-03-29T01:30:00Z', '2026-12-04T10:00Z']
const sources = [...seed.flatMap((s) => [s.debut, s.fin]), ...bords]
export const preparer = (n) => Array.from({ length: n }, (_, i) => sources[i % sources.length])
export const avant = (dates) => dates.map(avantF)
export const apres = (dates) => dates.map(apresF)
