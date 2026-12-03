// Journal des décisions Data Detective (localStorage, P1/P3).
// Chaque décision est scellée : SHA-256 de son contenu, qui inclut le sceau de la précédente.
// Modifier ou retirer une décision passée casse la chaîne. Limite : retirer la dernière ne se voit pas.
const KEY = 'sillage.decisions.v1'

export function loadDecisions() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

async function sceller(entree) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(entree)))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function saveDecision(d) {
  const all = loadDecisions()
  const e = { ...d, id: crypto.randomUUID(), date: new Date().toISOString(), precedent: all.at(-1)?.sceau ?? null }
  e.sceau = await sceller(e)
  all.push(e)
  localStorage.setItem(KEY, JSON.stringify(all))
  return all
}

// Retourne l'index de la première décision dont le sceau ou le chaînage ne tient plus, ou -1.
export async function verifierJournal(all = loadDecisions()) {
  for (const [i, e] of all.entries()) {
    if (!('precedent' in e)) continue // décision antérieure au scellement : rien à vérifier
    const { sceau, ...contenu } = e
    if (e.precedent !== (all[i - 1]?.sceau ?? null) || sceau !== (await sceller(contenu))) return i
  }
  return -1
}
