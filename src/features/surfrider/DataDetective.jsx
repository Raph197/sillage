import { useState } from 'react'
import { dureeMinutes } from '../../contracts/session.js'
import { loadDecisions, saveDecision } from '../../store/decisions.js'
import { formatLocal } from './format.js'
import { REGLE, TYPES, exposition, findAnomalies } from './analyse.js'

export default function DataDetective({ sessions, spot }) {
  const list = sessions.filter((s) => s.spot === spot)
  const anomalies = findAnomalies(list)
  const typeOf = new Map(anomalies.map((a) => [a.id, a.type]))
  const res = exposition(list)
  const [open, setOpen] = useState(false)
  const [rejoue, setRejoue] = useState(false)
  const [choix, setChoix] = useState('corrige')
  const [motif, setMotif] = useState('')
  const [journal, setJournal] = useState(loadDecisions)
  const [erreur, setErreur] = useState('')
  const derniere = journal.findLast((d) => d.spot === spot)

  function enregistrer(e) {
    e.preventDefault()
    if (!motif.trim()) return
    try {
      setJournal(saveDecision({ spot, decision: choix, motif: motif.trim(), initialH: res.initialH, corrigeH: res.corrigeH }))
      setMotif('')
      setErreur('')
    } catch {
      setErreur("Décision non enregistrée : le stockage de cet appareil est plein ou bloqué. Votre motif est conservé dans le champ.")
    }
  }

  return (
    <section aria-labelledby="dd-titre">
      <h2 id="dd-titre">Peut-on se fier à ce chiffre ?</h2>
      <p>
        Exposition cumulée à <strong>{spot}</strong>, calcul brut sur toutes les sessions reçues :{' '}
        <strong>{res.initialH} h</strong>.
        {res.ecartees > 0
          ? ` Le tableau ci-dessus affiche ${res.corrigeH} h après contrôle : ouvrez la preuve pour comprendre l'écart.`
          : ' Aucune anomalie détectée : ce chiffre est égal au chiffre corrigé.'}
      </p>
      {derniere && (
        <p>
          Votre dernière décision pour ce spot :{' '}
          <strong>{derniere.decision === 'corrige' ? 'correction acceptée' : 'anomalie laissée à vérifier'}</strong>{' '}
          ({formatLocal(derniere.date)}, « {derniere.motif} »).
        </p>
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Pourquoi ce chiffre ?
      </button>

      {open && (
        <div>
          <p>Règle de calcul : {REGLE}</p>
          <p>{list.length} sessions sources, dont {anomalies.length} anomalie(s) détectée(s).</p>
          <div className="cadre-tableau" tabIndex={0} role="region" aria-label="Tableau défilable"><table>
            <caption>Sessions sources de {spot}</caption>
            <thead>
              <tr><th>Id</th><th>Surfeur</th><th>Début</th><th>Durée (min)</th><th>Contrôle</th></tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td><td>{s.pseudo}</td><td>{formatLocal(s.debut)}</td><td>{dureeMinutes(s)}</td>
                  <td>{typeOf.has(s.id) ? `⚠ ${TYPES[typeOf.get(s.id)]}` : 'ok'}</td>
                </tr>
              ))}
            </tbody>
          </table></div>

          {anomalies.length === 0 ? (
            <p>Aucune incohérence à rejouer pour ce spot, donc aucune décision à prendre. Essayez La Torche.</p>
          ) : (<>
          <button type="button" onClick={() => setRejoue(true)}>
            Rejouer l'incohérence
          </button>
          {rejoue && (
            <p role="status">
              Résultat initial : <strong>{res.initialH} h</strong> → estimé après correction :{' '}
              <strong>{res.corrigeH} h</strong> ({res.ecartees} session(s) écartée(s)).
            </p>
          )}

          <form onSubmit={enregistrer}>
            <fieldset>
              <legend>Votre décision</legend>
              <label>
                <input type="radio" name="dd" checked={choix === 'corrige'} onChange={() => setChoix('corrige')} />
                Accepter la correction
              </label>
              <label>
                <input type="radio" name="dd" checked={choix === 'a_verifier'} onChange={() => setChoix('a_verifier')} />
                Laisser l'anomalie à vérifier
              </label>
              <label>
                Motif (obligatoire)
                <input value={motif} maxLength={200} onChange={(e) => setMotif(e.target.value)} required />
              </label>
              <button type="submit">Enregistrer</button>
            </fieldset>
          </form>
          {erreur && <p role="alert">{erreur}</p>}
          </>)}
        </div>
      )}

      {journal.length > 0 && (
        <div>
          <h3>Journal des décisions</h3>
          <ul>
            {journal.map((d) => (
              <li key={d.id ?? d.date}>
                {formatLocal(d.date)} — {d.spot} : {d.decision === 'corrige' ? 'correction acceptée' : 'laissée à vérifier'} ({d.initialH} h → {d.corrigeH} h) — « {d.motif} »
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
