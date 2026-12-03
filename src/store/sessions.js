// Seul point d'accès au localStorage pour les sessions (P1).
const KEY = 'sillage.sessions.v1'

export function loadSessions() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

export function saveSession(session) {
  const all = loadSessions().filter((s) => s.id !== session.id)
  all.push(session)
  localStorage.setItem(KEY, JSON.stringify(all))
  return all
}
