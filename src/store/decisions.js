// Journal des décisions Data Detective (localStorage, P1/P3).
const KEY = 'sillage.decisions.v1'

export function loadDecisions() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

export function saveDecision(d) {
  const all = [...loadDecisions(), { ...d, id: crypto.randomUUID(), date: new Date().toISOString() }]
  localStorage.setItem(KEY, JSON.stringify(all))
  return all
}
