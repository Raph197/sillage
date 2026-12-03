import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { envoyerVisite } from './audience.js'

// Monté une fois dans App.jsx : une page vue = un envoi anonyme (production seulement).
export default function Audience() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (import.meta.env.PROD) envoyerVisite(pathname)
  }, [pathname])
  return null
}
