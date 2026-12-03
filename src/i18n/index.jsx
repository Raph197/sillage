import { createContext, useContext } from 'react'
import fr from './fr.json'
import en from './en.json'

const DICOS = { fr, en }
export const LangueContext = createContext('fr')

export const useLangue = () => useContext(LangueContext)

// Traduction : retombe sur le français, puis sur la clé, plutôt que d'afficher du vide.
export function useT() {
  const langue = useLangue()
  return (cle) => DICOS[langue]?.[cle] ?? fr[cle] ?? cle
}
