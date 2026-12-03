import { createContext, useContext } from 'react'
import fr from './fr.json'
import en from './en.json'

const DICOS = { fr, en }
export const LangueContext = createContext('fr')

export const useLangue = () => useContext(LangueContext)

// Traduction : retombe sur le français, puis sur la clé, plutôt que d'afficher du vide.
// `vars` remplit les {trous} : t('quiz.progression', { n: 2, total: 10 }).
export const traduire = (langue, cle, vars = {}) =>
  (DICOS[langue]?.[cle] ?? fr[cle] ?? cle).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m))

export function useT() {
  const langue = useLangue()
  return (cle, vars) => traduire(langue, cle, vars)
}
