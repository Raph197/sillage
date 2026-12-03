// Session en cours (chrono lancé) et préférences. Seul accès au localStorage pour ces deux clés (P1).
const KEY_COURS = 'sillage.encours.v1'
const KEY_PREFS = 'sillage.prefs.v1'

function lire(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export const loadEnCours = () => lire(KEY_COURS) // { spotId, pseudo, debut } ou null
export const saveEnCours = (v) => localStorage.setItem(KEY_COURS, JSON.stringify(v))
export const clearEnCours = () => localStorage.removeItem(KEY_COURS)

export const loadPrefs = () => lire(KEY_PREFS) ?? {} // { pseudo, spotId }
export const savePrefs = (p) => localStorage.setItem(KEY_PREFS, JSON.stringify(p))
