import { useEffect, useState } from 'react'
import { fetchConditions } from './conditions.js'

// Conditions de mer d'un spot (P3). Placé sur l'accueil par P2.
export default function Conditions({ spotId }) {
  const [c, setC] = useState(undefined) // undefined = chargement, null = indisponible

  useEffect(() => {
    let annule = false
    fetchConditions(spotId).then((r) => !annule && setC(r))
    return () => {
      annule = true
    }
  }, [spotId])

  if (c === undefined) return <p role="status">Chargement des conditions…</p>
  if (c === null) return <p role="status">Conditions indisponibles pour ce spot.</p>
  return (
    <section aria-label="Conditions de mer">
      <dl>
        <dt>Houle</dt><dd>{c.wave_height} m</dd>
        <dt>Période</dt><dd>{c.wave_period} s</dd>
        <dt>Direction</dt><dd>{c.wave_direction}°</dd>
        <dt>Niveau de la mer</dt><dd>{c.sea_level_height_msl} m</dd>
      </dl>
      {c.repli && <p role="status">Données de repli (dernière valeur connue, hors connexion).</p>}
    </section>
  )
}
