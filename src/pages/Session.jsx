import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import spots from '../data/spots.json'
import { makeSession, validateSession } from '../contracts/session.js'
import { saveSession } from '../store/sessions.js'
import { clearEnCours, loadEnCours, loadPrefs, saveEnCours, savePrefs } from '../store/enCours.js'
import {
  FREQUENTATION_LIBELLES, OBSERVATIONS_LIBELLES, PRODUITS_LIBELLES, formatChrono, secondesEcoulees,
} from '../features/session/chrono.js'
import { Alerte, Bouton } from '../design/composants.jsx'

// Le chrono a son propre état : seul ce paragraphe se redessine chaque seconde, pas tout le formulaire.
function Chrono({ debut }) {
  const [maintenant, setMaintenant] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <p className="chrono" role="timer" aria-label="Durée de la session">
      {formatChrono(secondesEcoulees(debut, maintenant))}
    </p>
  )
}

export default function Session() {
  const navigate = useNavigate()
  const [enCours, setEnCours] = useState(loadEnCours)
  const [prefs] = useState(loadPrefs)
  const [spotId, setSpotId] = useState(prefs.spotId ?? spots[0].id)
  const [pseudo, setPseudo] = useState(prefs.pseudo ?? '')
  const [freq, setFreq] = useState({})
  const [obs, setObs] = useState([])
  const [produits, setProduits] = useState([])
  const [erreurs, setErreurs] = useState([])
  const [confirmeAbandon, setConfirmeAbandon] = useState(false)

  // Stockage plein, bloqué ou navigation privée stricte : on le dit au lieu d'échouer en silence.
  const STOCKAGE_KO = "le stockage de cet appareil est plein ou bloqué (navigation privée ?)"

  function demarrer() {
    const v = { spotId, pseudo: pseudo.trim(), debut: new Date().toISOString() }
    try {
      saveEnCours(v)
      savePrefs({ spotId, pseudo: v.pseudo })
    } catch {
      return setErreurs([`chrono non sauvegardé : ${STOCKAGE_KO}`])
    }
    setErreurs([])
    setEnCours(v)
  }

  function terminer(e) {
    e.preventDefault()
    const spot = spots.find((s) => s.id === enCours.spotId)
    if (!spot) return setErreurs(['spot inconnu, abandonnez puis relancez la session'])
    const session = makeSession({
      ville: spot.ville,
      spot: spot.nom,
      pseudo: enCours.pseudo,
      debut: enCours.debut,
      fin: new Date().toISOString(),
      frequentation: {
        baigneurs: 0, pratiquants: 0, bateauxPeche: 0, bateauxLoisir: 0, bateauxVoile: 0,
        ...Object.fromEntries(Object.entries(freq).map(([k, v]) => [k, Math.max(0, Math.floor(Number(v)) || 0)])),
      },
      observations: obs,
      produits,
    })
    const problemes = validateSession(session)
    if (problemes.length) return setErreurs(problemes)
    try {
      saveSession(session)
    } catch {
      // La session en cours est gardée : rien n'est perdu, l'utilisateur peut réessayer.
      return setErreurs([`session non enregistrée : ${STOCKAGE_KO}`])
    }
    clearEnCours()
    navigate('/debrief', { state: { id: session.id } })
  }

  function abandonner() {
    clearEnCours()
    setEnCours(null)
    setConfirmeAbandon(false)
  }

  const bascule = (liste, set, cle) =>
    set(liste.includes(cle) ? liste.filter((x) => x !== cle) : [...liste, cle])

  if (!enCours) {
    return (
      <>
        <h1>Nouvelle session</h1>
        <p className="chapo">Lancez le chrono en entrant dans l'eau. En sortant, vous noterez ce que vous avez vu : vingt secondes suffisent.</p>
        <section className="panneau panneau-imprime" aria-label="Lancer une session">
          <div className="choix-spot">
            <label>
              Spot
              <select value={spotId} onChange={(e) => setSpotId(e.target.value)}>
                {spots.map((s) => <option key={s.id} value={s.id}>{s.nom}, {s.ville}</option>)}
              </select>
            </label>
            <label>
              Pseudo (facultatif)
              <input value={pseudo} maxLength={30} autoComplete="off" onChange={(e) => setPseudo(e.target.value)} />
            </label>
            <Bouton onClick={demarrer}>Lancer le chrono</Bouton>
          </div>
          {erreurs.length > 0 && <Alerte>Impossible de lancer : {erreurs.join(', ')}.</Alerte>}
          <p className="legende">Pas besoin de votre vrai nom : un pseudo suffit, ou rien. Tout reste sur cet appareil.</p>
        </section>
      </>
    )
  }

  return (
    <form onSubmit={terminer}>
      <h1>Session en cours</h1>
      <p className="contexte-session">
        <strong>{spots.find((s) => s.id === enCours.spotId)?.nom ?? 'Spot inconnu'}</strong>
        {enCours.pseudo && `, ${enCours.pseudo}`}. Le chrono continue même si vous fermez la page.
      </p>
      <Chrono debut={enCours.debut} />

      <fieldset>
        <legend>Qui était dans l'eau ?</legend>
        <div className="grille-champs">
          {Object.entries(FREQUENTATION_LIBELLES).map(([k, l]) => (
            <label key={k}>
              {l}
              <input type="number" min="0" inputMode="numeric" value={freq[k] ?? ''} placeholder="0"
                onChange={(e) => setFreq({ ...freq, [k]: e.target.value })} />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="pastilles">
        <legend>Qu'avez-vous observé ?</legend>
        {Object.entries(OBSERVATIONS_LIBELLES).map(([k, l]) => (
          <label key={k}>
            <input type="checkbox" checked={obs.includes(k)} onChange={() => bascule(obs, setObs, k)} /> {l}
          </label>
        ))}
      </fieldset>

      <fieldset className="pastilles">
        <legend>Produits utilisés avant l'eau</legend>
        {Object.entries(PRODUITS_LIBELLES).map(([k, l]) => (
          <label key={k}>
            <input type="checkbox" checked={produits.includes(k)} onChange={() => bascule(produits, setProduits, k)} /> {l}
          </label>
        ))}
      </fieldset>

      {erreurs.length > 0 && <Alerte>Impossible d'enregistrer : {erreurs.join(', ')}.</Alerte>}
      <p className="actions">
        <Bouton type="submit">Terminer et enregistrer</Bouton>
        {!confirmeAbandon && <Bouton secondaire onClick={() => setConfirmeAbandon(true)}>Abandonner</Bouton>}
      </p>
      {confirmeAbandon && (
        <div role="group" aria-labelledby="abandon-titre" className="alerte apparait">
          <p id="abandon-titre">Abandonner efface le chrono et ce que vous avez saisi. La session ne sera pas enregistrée.</p>
          <p className="actions">
            <Bouton onClick={abandonner}>Oui, abandonner</Bouton>
            <Bouton secondaire onClick={() => setConfirmeAbandon(false)}>Continuer la session</Bouton>
          </p>
        </div>
      )}
    </form>
  )
}
