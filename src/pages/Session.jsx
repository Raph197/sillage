import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import spots from '../data/spots.json'
import { makeSession, validateSession } from '../contracts/session.js'
import { saveSession } from '../store/sessions.js'
import { clearEnCours, loadEnCours, loadPrefs, saveEnCours, savePrefs } from '../store/enCours.js'
import { FREQUENTATION, formatChrono, secondesEcoulees } from '../features/session/chrono.js'
import { OBSERVATIONS, PRODUITS } from '../contracts/session.js'
import { Alerte, Bouton } from '../design/composants.jsx'
import { useT } from '../i18n/index.jsx'

// Le chrono a son propre état : seul ce paragraphe se redessine chaque seconde, pas tout le formulaire.
function Chrono({ debut }) {
  const t = useT()
  const [maintenant, setMaintenant] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <p className="chrono" role="timer" aria-label={t('session.chrono.aria')}>
      {formatChrono(secondesEcoulees(debut, maintenant))}
    </p>
  )
}

export default function Session() {
  const t = useT()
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
  const STOCKAGE_KO = t('session.stockageKo')

  function demarrer() {
    const v = { spotId, pseudo: pseudo.trim(), debut: new Date().toISOString() }
    try {
      saveEnCours(v)
      savePrefs({ spotId, pseudo: v.pseudo })
    } catch {
      return setErreurs([t('session.err.chrono', { raison: STOCKAGE_KO })])
    }
    setErreurs([])
    setEnCours(v)
  }

  function terminer(e) {
    e.preventDefault()
    const spot = spots.find((s) => s.id === enCours.spotId)
    if (!spot) return setErreurs([t('session.err.spot')])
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
    if (problemes.length) return setErreurs(problemes.map((p) => t(`valid.${p}`)))
    try {
      saveSession(session)
    } catch {
      // La session en cours est gardée : rien n'est perdu, l'utilisateur peut réessayer.
      return setErreurs([t('session.err.enregistrement', { raison: STOCKAGE_KO })])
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
        <h1>{t('session.nouvelle')}</h1>
        <p className="chapo">{t('session.chapo')}</p>
        <section className="panneau panneau-imprime" aria-label={t('session.lancerAria')}>
          <div className="choix-spot">
            <label>
              {t('session.spot')}
              <select value={spotId} onChange={(e) => setSpotId(e.target.value)}>
                {spots.map((s) => <option key={s.id} value={s.id}>{s.nom}, {s.ville}</option>)}
              </select>
            </label>
            <label>
              {t('session.pseudo')}
              <input value={pseudo} maxLength={30} autoComplete="off" onChange={(e) => setPseudo(e.target.value)} />
            </label>
            <Bouton onClick={demarrer}>{t('session.lancer')}</Bouton>
          </div>
          {erreurs.length > 0 && <Alerte>{t('session.impossibleLancer', { erreurs: erreurs.join(', ') })}</Alerte>}
          <p className="legende">{t('session.viePrivee')}</p>
        </section>
      </>
    )
  }

  return (
    <form onSubmit={terminer}>
      <h1>{t('session.enCours')}</h1>
      <p className="contexte-session">
        <strong>{spots.find((s) => s.id === enCours.spotId)?.nom ?? t('session.spotInconnu')}</strong>
        {enCours.pseudo && `, ${enCours.pseudo}`}. {t('session.continue')}
      </p>
      <Chrono debut={enCours.debut} />

      <fieldset>
        <legend>{t('session.qui')}</legend>
        <div className="grille-champs">
          {FREQUENTATION.map((k) => (
            <label key={k}>
              {t(`freq.${k}`)}
              <input type="number" min="0" inputMode="numeric" value={freq[k] ?? ''} placeholder="0"
                onChange={(e) => setFreq({ ...freq, [k]: e.target.value })} />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="pastilles">
        <legend>{t('session.observe')}</legend>
        {OBSERVATIONS.map((k) => (
          <label key={k}>
            <input type="checkbox" checked={obs.includes(k)} onChange={() => bascule(obs, setObs, k)} /> {t(`obs.${k}`)}
          </label>
        ))}
      </fieldset>

      <fieldset className="pastilles">
        <legend>{t('session.produits')}</legend>
        {PRODUITS.map((k) => (
          <label key={k}>
            <input type="checkbox" checked={produits.includes(k)} onChange={() => bascule(produits, setProduits, k)} /> {t(`prod.${k}`)}
          </label>
        ))}
      </fieldset>

      {erreurs.length > 0 && <Alerte>{t('session.impossibleEnregistrer', { erreurs: erreurs.join(', ') })}</Alerte>}
      <p className="actions">
        <Bouton type="submit">{t('session.terminer')}</Bouton>
        {!confirmeAbandon && <Bouton secondaire onClick={() => setConfirmeAbandon(true)}>{t('session.abandonner')}</Bouton>}
      </p>
      {confirmeAbandon && (
        <div role="group" aria-labelledby="abandon-titre" className="alerte apparait">
          <p id="abandon-titre">{t('session.abandonTexte')}</p>
          <p className="actions">
            <Bouton onClick={abandonner}>{t('session.oui')}</Bouton>
            <Bouton secondaire onClick={() => setConfirmeAbandon(false)}>{t('session.continuer')}</Bouton>
          </p>
        </div>
      )}
    </form>
  )
}
