import { useEffect, useState } from 'react'
import { Valeur } from '../../design/composants.jsx'
import { formatLocal } from '../surfrider/format.js'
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
      <dl className="valeurs">
        <div><dt>Houle</dt><dd><Valeur nombre={c.wave_height} unite="m" /></dd></div>
        <div><dt>Période</dt><dd><Valeur nombre={c.wave_period} unite="s" /></dd></div>
        <div><dt>Vient du</dt><dd><Valeur nombre={c.wave_direction} unite="°" /></dd></div>
        <div><dt>Niveau d'eau</dt><dd><Valeur nombre={c.sea_level_height_msl} unite="m" /></dd></div>
      </dl>
      {/* Open-Meteo renvoie l'heure en UTC sans suffixe : on l'ajoute avant de convertir. */}
      <p className="legende">
        Niveau d'eau : écart avec le niveau moyen de la mer (marée).{' '}
        {c.repli ? 'Données de repli (dernière valeur connue, hors connexion)' : 'Source : Open-Meteo Marine'}
        {c.time && `, relevé du ${formatLocal(`${c.time}Z`)} (heure de Paris).`}
      </p>
    </section>
  )
}
