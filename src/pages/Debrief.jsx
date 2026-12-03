import { useLocation } from 'react-router-dom'
import { dureeMinutes } from '../contracts/session.js'
import { loadSessions } from '../store/sessions.js'
import { formatLocal } from '../features/surfrider/format.js'
import { OBSERVATIONS_LIBELLES, PRODUITS_LIBELLES } from '../features/session/chrono.js'
import { Valeur, LienBouton } from '../design/composants.jsx'

export default function Debrief() {
  const { state } = useLocation()
  const toutes = loadSessions()
  const s = toutes.find((x) => x.id === state?.id) ?? toutes.at(-1)

  if (!s) {
    return (
      <>
        <h1>Aucune session à résumer</h1>
        <p>Enregistrez une session pour voir son résumé ici.</p>
        <LienBouton to="/session">Nouvelle session</LienBouton>
      </>
    )
  }

  const liste = (cles, libelles) => (cles.length ? cles.map((c) => libelles[c]).join(', ') : 'Rien de signalé')
  return (
    <>
      <h1>Session enregistrée</h1>
      <p>{s.spot}, {s.ville} · {formatLocal(s.debut)}</p>
      <dl className="valeurs">
        <div><dt>Durée</dt><dd><Valeur nombre={dureeMinutes(s)} unite="min" /></dd></div>
        <div><dt>Pratiquants</dt><dd><Valeur nombre={s.frequentation.pratiquants} /></dd></div>
        <div><dt>Baigneurs</dt><dd><Valeur nombre={s.frequentation.baigneurs} /></dd></div>
      </dl>
      <h2>Observations</h2>
      <p>{liste(s.observations, OBSERVATIONS_LIBELLES)}</p>
      <h2>Produits avant l'eau</h2>
      <p>{liste(s.produits, PRODUITS_LIBELLES)}</p>
      <p>
        <LienBouton to="/affiche">Voir mon affiche</LienBouton>{' '}
        <LienBouton secondaire to="/session">Nouvelle session</LienBouton>
      </p>
    </>
  )
}
