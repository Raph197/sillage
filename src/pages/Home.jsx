import { useState } from 'react'
import spots from '../data/spots.json'
import Conditions from '../features/conditions/Conditions.jsx'
import { LienBouton } from '../design/composants.jsx'

export default function Home() {
  const [spotId, setSpotId] = useState(spots[0].id)

  return (
    <>
      <section className="hero">
        <h1>Chaque session laisse un sillage</h1>
        <svg className="sillage-hero" viewBox="0 0 600 120" aria-hidden="true" focusable="false">
          <path className="encre-bleue" pathLength="1" d="M10 80 C120 10 200 110 320 60 S520 20 590 70" />
          <path className="encre-corail" pathLength="1" d="M10 95 C140 30 220 120 340 80 S500 50 590 90" />
        </svg>
        <p>
          Notez vos sessions de surf, signalez ce que vous voyez dans l'eau, et obtenez l'affiche de votre saison.
        </p>
        <p>
          <LienBouton to="/session">Démarrer une session</LienBouton>
        </p>
      </section>

      <section className="panneau" aria-labelledby="titre-conditions">
        <h2 id="titre-conditions">La mer maintenant</h2>
        <div className="choix-spot">
          <label>
            Spot
            <select value={spotId} onChange={(e) => setSpotId(e.target.value)}>
              {spots.map((s) => (
                <option key={s.id} value={s.id}>{s.nom}, {s.ville}</option>
              ))}
            </select>
          </label>
        </div>
        <Conditions spotId={spotId} />
      </section>
    </>
  )
}
