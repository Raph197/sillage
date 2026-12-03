import { useMemo } from 'react'
import seed from '../data/sessions.seed.json'
import { loadSessions } from '../store/sessions.js'
import { genererAffiche } from '../features/affiche/affiche.js'
import AfficheSvg from '../features/affiche/Affiche.jsx'
import BoutonsPartage from '../features/legal/BoutonsPartage.jsx'
import { Alerte, Chiffres, LienBouton } from '../design/composants.jsx'

export default function Affiche() {
  const { affiche, demo } = useMemo(() => {
    const miennes = loadSessions()
    const demo = miennes.length === 0
    return { affiche: genererAffiche(demo ? seed.filter((s) => s.spot === 'La Torche') : miennes), demo }
  }, [])

  return (
    <>
      <h1>Votre saison</h1>
      <div className="mur">
        <AfficheSvg affiche={affiche} />
        <div>
          {demo && (
            <Alerte>
              Vous n'avez pas encore enregistré de session : cette affiche est composée avec des sessions fictives.
            </Alerte>
          )}
          <p className="chapo">
            Chaque trait est une session. Sa hauteur suit la date, sa longueur la durée passée dans l'eau.
            Les deux encres se superposent comme sur une impression risographie.
          </p>
          <Chiffres items={[
            { libelle: affiche.sessions > 1 ? 'sessions' : 'session', nombre: affiche.sessions, ton: 'donnee' },
            { libelle: 'heures dans l’eau', nombre: affiche.heures },
          ]} />
          {demo && (
            <p className="actions">
              <LienBouton to="/session">Enregistrer ma première session</LienBouton>
            </p>
          )}
          <BoutonsPartage />
        </div>
      </div>
    </>
  )
}
