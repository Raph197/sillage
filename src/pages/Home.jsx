import { useState } from 'react'
import { Link } from 'react-router-dom'
import spots from '../data/spots.json'
import Conditions from '../features/conditions/Conditions.jsx'
import WidgetBouee from '../features/sonde/WidgetBouee.jsx'
import { useT } from '../i18n/index.jsx'
import { LienBouton } from '../design/composants.jsx'

// Les trois choses qu'on fait sur Sillage, dans l'ordre où on les découvre.
const ENTREES = [
  { to: '/session', titre: 'Le carnet', texte: 'Un chrono quand vous entrez dans l’eau, vingt secondes pour noter ce que vous avez vu en sortant.' },
  { to: '/affiche', titre: 'L’affiche', texte: 'Chaque session trace un trait. La saison se compose en affiche à deux encres, à partager.' },
  { to: '/surfrider', titre: 'Pour Surfrider', texte: 'Toutes les sessions, réunies, montrent combien d’heures les surfeurs passent exposés, spot par spot.' },
]

export default function Home() {
  const t = useT()
  const [spotId, setSpotId] = useState(spots[0].id)

  return (
    <>
      <section className="hero" aria-labelledby="titre-accueil">
        <h1 id="titre-accueil">{t('home.titre')}</h1>
        <div className="hero-texte">
          <p className="chapo">{t('home.texte')}</p>
          <p className="actions">
            <LienBouton to="/session">{t('home.cta')}</LienBouton>
            <LienBouton secondaire to="/affiche">Voir une affiche</LienBouton>
          </p>
        </div>
      </section>
      <svg className="sillage-hero" viewBox="0 0 1200 160" aria-hidden="true" focusable="false">
        <path className="encre-bleue" pathLength="1" d="M0 96 C180 20 330 150 560 78 S930 18 1200 86" />
        <path className="encre-corail" pathLength="1" d="M0 120 C200 46 360 160 590 104 S960 58 1200 112" />
      </svg>

      <div className="accueil-grille">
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
        <WidgetBouee />
      </div>

      <ul className="entrees" aria-label="Ce que vous pouvez faire">
        {ENTREES.map((e) => (
          <li key={e.to}>
            <h3><Link to={e.to}>{e.titre}</Link></h3>
            <p>{e.texte}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
