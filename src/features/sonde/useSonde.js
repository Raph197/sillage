import { useCallback, useEffect, useRef, useState } from 'react'
import { etatMesure } from '../../contracts/mesure.js'
import { SONDE, heureReleve, serie, valeurA } from './simulation.js'

const FENETRE = 36 // relevés affichés (6 h simulées)
const DEPART = 400 // on démarre au relevé 400 : la courbe a déjà un passé
const PERIODE_MS = 2000

// État « en direct » de la bouée : un nouveau relevé toutes les 2 s.
export function useSonde() {
  const [i, setI] = useState(DEPART)
  const [pics, setPics] = useState([])
  const [seuil, setSeuilBrut] = useState(SONDE.seuilDefaut)
  const [enPause, setEnPause] = useState(false)
  const [journal, setJournal] = useState([])
  const precedent = useRef('normal')

  useEffect(() => {
    if (enPause) return undefined
    const t = setInterval(() => setI((x) => x + 1), PERIODE_MS)
    return () => clearInterval(t)
  }, [enPause])

  const valeur = valeurA(i, { pics })
  const etat = etatMesure(valeur, seuil)

  // Une ligne de journal à chaque passage en alerte (pas à chaque relevé en alerte).
  useEffect(() => {
    if (etat === 'alerte' && precedent.current !== 'alerte') {
      setJournal((j) => [{ i, valeur, heure: heureReleve(i) }, ...j].slice(0, 20))
    }
    precedent.current = etat
  }, [etat, i, valeur])

  const forcer = useCallback(() => setPics((p) => [...p, { i0: i, amp: seuil * 1.5, immediat: true }]), [i, seuil])
  const setSeuil = (v) => {
    const n = Number(v)
    if (Number.isFinite(n)) setSeuilBrut(Math.min(60, Math.max(5, n)))
  }

  return { i, valeur, etat, seuil, setSeuil, forcer, enPause, setEnPause, journal, releves: serie(i, FENETRE, { pics }) }
}
