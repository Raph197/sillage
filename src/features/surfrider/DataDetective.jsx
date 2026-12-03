import { useState } from 'react'
import { dureeMinutes } from '../../contracts/session.js'
import { loadDecisions, saveDecision } from '../../store/decisions.js'
import { Bouton, Chiffre, Pastille } from '../../design/composants.jsx'
import { formatLocal } from './format.js'
import { REGLE, TYPES, exposition, findAnomalies } from './analyse.js'

const libelleDecision = (d) => (d === 'corrige' ? 'correction acceptée' : 'laissée à vérifier')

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
  const max = Math.max(1, res.initialH)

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
    <section className="dossier" aria-labelledby="dd-titre">
      <h2 id="dd-titre">Peut-on se fier au chiffre de {spot} ?</h2>

      <div className="comparaison">
        <p>
          <span className="sr-only">Calcul brut : </span>
          <Chiffre nombre={res.initialH} unite="h brutes" ton={res.ecartees ? 'signal' : undefined} />
        </p>
        <span className="fleche" aria-hidden="true">→</span>
        <p>
          <span className="sr-only">Après contrôle : </span>
          <Chiffre nombre={res.corrigeH} unite="h retenues" ton="donnee" />
        </p>
        <span className="barre-trait" aria-hidden="true">
          <span style={{ '--part': res.corrigeH / max }} />
          {res.ecartees > 0 && <span style={{ '--part': (res.initialH - res.corrigeH) / max }} />}
        </span>
      </div>
      <p>
        {res.ecartees > 0
          ? `${res.ecartees} session(s) écartée(s) par le contrôle. Ouvrez la preuve pour voir lesquelles et pourquoi.`
          : 'Aucune anomalie détectée : le chiffre brut est égal au chiffre corrigé.'}
      </p>
      {derniere && (
        <p className="retour">
          Votre dernière décision pour ce spot :{' '}
          <strong>{libelleDecision(derniere.decision)}</strong> ({formatLocal(derniere.date)}, « {derniere.motif} »).
        </p>
      )}
      <p className="actions">
        <Bouton secondaire aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Masquer la preuve' : 'Pourquoi ce chiffre ?'}
        </Bouton>
      </p>

      {open && (
        <div className="apparait">
          <p><strong>Règle de calcul.</strong> {REGLE}</p>
          <p>{list.length} sessions sources, dont {anomalies.length} anomalie(s) surlignée(s) en corail.</p>
          <div className="cadre-tableau" tabIndex={0} role="region" aria-label="Sessions sources (tableau défilable)"><table>
            <caption>Sessions sources de {spot}</caption>
            <thead>
              <tr><th scope="col">Id</th><th scope="col">Surfeur</th><th scope="col">Début</th><th scope="col" className="nombre">Durée (min)</th><th scope="col">Contrôle</th></tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className={typeOf.has(s.id) ? 'ligne-signal' : ''}>
                  <td>{s.id}</td><td>{s.pseudo}</td><td>{formatLocal(s.debut)}</td><td className="nombre">{dureeMinutes(s)}</td>
                  <td>{typeOf.has(s.id) ? <Pastille>{TYPES[typeOf.get(s.id)]}</Pastille> : <Pastille neutre>ok</Pastille>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>

          {anomalies.length === 0 ? (
            <p>Aucune incohérence à rejouer pour ce spot, donc aucune décision à prendre. Essayez La Torche.</p>
          ) : (<>
            <p className="actions">
              <Bouton onClick={() => setRejoue(true)}>Rejouer l'incohérence</Bouton>
            </p>
            {rejoue && (
              <p className="retour apparait" role="status">
                Résultat initial : <strong>{res.initialH} h</strong> → estimé après correction :{' '}
                <strong>{res.corrigeH} h</strong> ({res.ecartees} session(s) écartée(s)).
              </p>
            )}

            <form onSubmit={enregistrer}>
              <fieldset className="pastilles">
                <legend>Votre décision</legend>
                <label>
                  <input type="radio" name="dd" checked={choix === 'corrige'} onChange={() => setChoix('corrige')} />
                  Accepter la correction
                </label>
                <label>
                  <input type="radio" name="dd" checked={choix === 'a_verifier'} onChange={() => setChoix('a_verifier')} />
                  Laisser l'anomalie à vérifier
                </label>
              </fieldset>
              <label>
                Motif (obligatoire)
                <input value={motif} maxLength={200} onChange={(e) => setMotif(e.target.value)} required />
              </label>
              <p className="actions"><button type="submit">Enregistrer la décision</button></p>
            </form>
            {erreur && <p className="alerte" role="alert">{erreur}</p>}
          </>)}
        </div>
      )}

      {journal.length > 0 && (
        <>
          <h3>Journal des décisions</h3>
          <ol className="journal">
            {journal.map((d) => (
              <li key={d.id ?? d.date}>
                <Pastille bleue={d.decision === 'corrige'}>{libelleDecision(d.decision)}</Pastille>
                <strong>{d.spot}</strong>, {formatLocal(d.date)} : {d.initialH} h → {d.corrigeH} h. « {d.motif} »
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}
