import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { LangueContext } from '../../i18n/index.jsx'
import { REPOS, etatA } from './evenements.js'

const TraverseeContext = createContext({ actif: false, secondes: 0, etat: REPOS, lancer() {}, arreter() {} })
export const useTraversee = () => useContext(TraverseeContext)

// Monté une fois dans App.jsx : pilote le thème, la langue et la secousse de toute l'interface.
export function TraverseeProvider({ children }) {
  const [debut, setDebut] = useState(null)
  const [secondes, setSecondes] = useState(0)

  useEffect(() => {
    if (debut === null) return undefined
    const t = setInterval(() => setSecondes(Math.floor((Date.now() - debut) / 1000)), 500)
    return () => clearInterval(t)
  }, [debut])

  const actif = debut !== null
  const etat = actif ? etatA(secondes) : REPOS

  useEffect(() => {
    const racine = document.documentElement
    racine.dataset.theme = etat.theme
    racine.lang = etat.langue
    racine.classList.toggle('secousse', etat.secousse)
    return () => {
      racine.dataset.theme = 'clair'
      racine.lang = 'fr'
      racine.classList.remove('secousse')
    }
  }, [etat.theme, etat.langue, etat.secousse])

  const valeur = useMemo(
    () => ({
      actif, secondes, etat,
      lancer: () => { setSecondes(0); setDebut(Date.now()) },
      arreter: () => setDebut(null),
    }),
    [actif, secondes, etat],
  )

  return (
    <TraverseeContext.Provider value={valeur}>
      <LangueContext.Provider value={etat.langue}>{children}</LangueContext.Provider>
    </TraverseeContext.Provider>
  )
}
