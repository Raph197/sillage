import { useState } from 'react'
import { Link } from 'react-router-dom'
import spots from '../data/spots.json'
import Conditions from '../features/conditions/Conditions.jsx'
import WidgetBouee from '../features/sonde/WidgetBouee.jsx'
import { useT } from '../i18n/index.jsx'
import { LienBouton } from '../design/composants.jsx'

// Le parcours d'un surfeur sur Sillage ; `defi` rappelle quel défi du concours chaque étape porte.
// Titres et textes : clés home.e.<page>.titre / .texte de src/i18n.
const ENTREES = [
  { to: '/session', cle: 'session' },
  { to: '/affiche', cle: 'affiche' },
  { to: '/surfrider', cle: 'surfrider', defi: 'Data Detective' },
  { to: '/sonde', cle: 'sonde', defi: 'Ctrl+Alt+Lab' },
  { to: '/traversee', cle: 'traversee', defi: 'Getlink' },
  { to: '/coulisses', cle: 'coulisses', defi: 'Conforme · GreenSkill' },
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
            <LienBouton secondaire to="/affiche">{t('home.voirAffiche')}</LienBouton>
          </p>
        </div>
      </section>
      <svg className="sillage-hero" viewBox="0 0 1200 160" aria-hidden="true" focusable="false">
        <path className="encre-bleue" pathLength="1" d="M0 96 C180 20 330 150 560 78 S930 18 1200 86" />
        <path className="encre-corail" pathLength="1" d="M0 120 C200 46 360 160 590 104 S960 58 1200 112" />
      </svg>

      <div className="accueil-grille">
        <section className="panneau" aria-labelledby="titre-conditions">
          <h2 id="titre-conditions">{t('home.mer')}</h2>
          <div className="choix-spot">
            <label>
              {t('session.spot')}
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

      <ul className="entrees" aria-label={t('home.parcours')}>
        {ENTREES.map((e, i) => (
          <li key={e.to}>
            <span className="entree-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            {e.defi && <span className="entree-defi">{e.defi}</span>}
            <h3><Link to={e.to}>{t(`home.e.${e.cle}.titre`)}</Link></h3>
            <p>{t(`home.e.${e.cle}.texte`)}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
