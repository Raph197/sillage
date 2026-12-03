import { useMemo } from 'react'
import seed from '../data/sessions.seed.json'
import { loadSessions } from '../store/sessions.js'
import { genererAffiche } from '../features/affiche/affiche.js'
import AfficheSvg from '../features/affiche/Affiche.jsx'
import BoutonsPartage from '../features/legal/BoutonsPartage.jsx'
import { Alerte, LienBouton } from '../design/composants.jsx'

export default function Affiche() {
  const { affiche, demo } = useMemo(() => {
    const miennes = loadSessions()
    const demo = miennes.length === 0
    return { affiche: genererAffiche(demo ? seed.filter((s) => s.spot === 'La Torche') : miennes), demo }
  }, [])

  return (
    <>
      <h1>Votre saison</h1>
      {demo && (
        <Alerte>
          Vous n'avez pas encore enregistré de session. Cette affiche montre des sessions fictives.
        </Alerte>
      )}
      <AfficheSvg affiche={affiche} />
      <BoutonsPartage />
      {demo && (
        <p>
          <LienBouton to="/session">Enregistrer ma première session</LienBouton>
        </p>
      )}
    </>
  )
}
