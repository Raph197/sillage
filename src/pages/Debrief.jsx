import { useLocation } from 'react-router-dom'
import { dureeMinutes } from '../contracts/session.js'
import { loadSessions } from '../store/sessions.js'
import { formatLocal } from '../features/surfrider/format.js'
import { OBSERVATIONS_LIBELLES, PRODUITS_LIBELLES } from '../features/session/chrono.js'
import { Chiffres, LienBouton, Pastille } from '../design/composants.jsx'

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

  const pastilles = (cles, libelles, signal) =>
    cles.length
      ? <p className="liste-nue">{cles.map((c) => <Pastille key={c} neutre={!signal}>{libelles[c]}</Pastille>)}</p>
      : <p className="legende">Rien de signalé.</p>
  return (
    <>
      <h1>Session enregistrée</h1>
      <p className="chapo">{s.spot}, {s.ville}, le {formatLocal(s.debut)}. Elle s'ajoute à votre affiche.</p>
      <Chiffres items={[
        { libelle: 'minutes dans l’eau', nombre: dureeMinutes(s), ton: 'donnee' },
        { libelle: 'pratiquants autour de vous', nombre: s.frequentation.pratiquants },
        { libelle: 'baigneurs', nombre: s.frequentation.baigneurs },
      ]} />
      <h2>Ce que vous avez vu</h2>
      {pastilles(s.observations, OBSERVATIONS_LIBELLES, true)}
      <h2>Produits avant l'eau</h2>
      {pastilles(s.produits, PRODUITS_LIBELLES, false)}
      <p className="actions">
        <LienBouton to="/affiche">Voir mon affiche</LienBouton>
        <LienBouton secondaire to="/session">Nouvelle session</LienBouton>
      </p>
    </>
  )
}
