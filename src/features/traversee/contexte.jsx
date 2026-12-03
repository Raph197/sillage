import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { LangueContext } from '../../i18n/index.jsx'
import { PHASES, REPOS, etatA } from './evenements.js'
import { fetchSimule, reseauReel } from './reseau.js'

const TraverseeContext = createContext({ actif: false, secondes: 0, etat: REPOS, reseau: 'bon', simule: false, lancer() {}, arreter() {}, allerA() {} })
export const useTraversee = () => useContext(TraverseeContext)

// L'heure de départ survit au rechargement de l'onglet (même hors connexion) : la traversée reprend où elle en était.
const CLE = 'sillage.traversee.v1'
const lireDebut = () => {
  try { return Number(sessionStorage.getItem(CLE)) || null } catch { return null }
}
const ecrireDebut = (d) => {
  try { d === null ? sessionStorage.removeItem(CLE) : sessionStorage.setItem(CLE, String(d)) } catch { /* stockage bloqué : la traversée marche, sans reprise */ }
}

function useReseauReel() {
  const [r, setR] = useState(() => reseauReel())
  useEffect(() => {
    const maj = () => setR(reseauReel())
    addEventListener('online', maj)
    addEventListener('offline', maj)
    navigator.connection?.addEventListener?.('change', maj)
    return () => {
      removeEventListener('online', maj)
      removeEventListener('offline', maj)
      navigator.connection?.removeEventListener?.('change', maj)
    }
  }, [])
  return r
}

const PIRE = { bon: 0, faible: 1, coupe: 2 }

// Monté une fois dans App.jsx : pilote le thème, la langue, la secousse et le réseau de toute l'interface.
export function TraverseeProvider({ children }) {
  const [debut, setDebut] = useState(lireDebut)
  const [secondes, setSecondes] = useState(() => (debut ? Math.floor((Date.now() - debut) / 1000) : 0))
  const reel = useReseauReel()

  useEffect(() => {
    if (debut === null) return undefined
    const maj = () => setSecondes(Math.floor((Date.now() - debut) / 1000))
    maj()
    const t = setInterval(maj, 500)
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

  // Toute l'appli (conditions de mer, statistiques, audience) subit la coupure, comme dans le vrai tunnel.
  // Layout effect : il passe avant les effets des enfants, dont les requêtes doivent déjà être coupées.
  useLayoutEffect(() => {
    if (etat.reseau === 'bon') return undefined
    const fetchReel = window.fetch
    window.fetch = fetchSimule(fetchReel, etat.reseau)
    return () => { window.fetch = fetchReel }
  }, [etat.reseau])

  const valeur = useMemo(() => {
    const demarrer = (d) => { ecrireDebut(d); setDebut(d); setSecondes(d ? Math.floor((Date.now() - d) / 1000) : 0) }
    return {
      actif, secondes, etat,
      // Réseau affiché : le pire des deux, pour ne jamais annoncer « bon » quand l'appareil est vraiment hors ligne.
      reseau: PIRE[reel] >= PIRE[etat.reseau] ? reel : etat.reseau,
      simule: PIRE[etat.reseau] > PIRE[reel],
      lancer: () => demarrer(Date.now()),
      arreter: () => demarrer(null),
      // Démonstration : saute directement à un événement de la chronologie.
      allerA: (phase) => demarrer(Date.now() - PHASES.find((p) => p.phase === phase).debut * 1000),
    }
  }, [actif, secondes, etat, reel])

  return (
    <TraverseeContext.Provider value={valeur}>
      <LangueContext.Provider value={etat.langue}>{children}</LangueContext.Provider>
    </TraverseeContext.Provider>
  )
}
