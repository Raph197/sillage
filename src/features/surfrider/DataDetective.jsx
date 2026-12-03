import { useState } from 'react'
import { dureeMinutes } from '../../contracts/session.js'
import { saveDecision } from '../../store/decisions.js'
import { Bouton, Chiffre, Pastille } from '../../design/composants.jsx'
import { formatLocal } from './format.js'
import { CAS, REGLE, TYPES, decisionEnVigueur, empreinte, exposition, findAnomalies, injecter } from './analyse.js'

const libelleDecision = (d) => (d === 'corrige' ? 'correction acceptée' : 'laissée à vérifier')
const ecart = (a, b) => Math.round((a - b) * 10) / 10
const signe = (n) => (n > 0 ? `+${n}` : `${n}`)

// Où en est une décision du journal par rapport aux données d'aujourd'hui.
function statut(d, fiables, empActuelle) {
  if (!fiables.includes(d)) return 'sceau rompu : ignorée par le calcul'
  if (!d.empreinte) return 'ancienne version, non scellée'
  if (d.cas) return `cas rejoué : ${CAS[d.cas]?.titre ?? d.cas}`
  if (d.empreinte !== empActuelle) return 'données modifiées depuis : ne s’applique plus'
  return decisionEnVigueur(fiables, d.spot, empActuelle) === d ? 'en vigueur sur le chiffre affiché' : 'remplacée par une décision plus récente'
}

export default function DataDetective({ sessions, spot, journal, fiables, rupture, onJournal }) {
  const reelles = sessions.filter((s) => s.spot === spot)
  const [cas, setCas] = useState(null)
  const vue = cas ? injecter(reelles, cas) : reelles
  const anomalies = findAnomalies(vue)
  const typeOf = new Map(anomalies.map((a) => [a.id, a.type]))
  const res = exposition(vue)
  const avant = exposition(reelles)
  const empReelle = empreinte(reelles)
  const enVigueur = decisionEnVigueur(fiables, spot, empReelle)
  const [open, setOpen] = useState(false)
  const [choix, setChoix] = useState('corrige')
  const [motif, setMotif] = useState('')
  const [erreur, setErreur] = useState('')
  const max = Math.max(1, res.initialH, res.corrigeH)
  const rang = (s) => 2 * s.id.startsWith('rejeu') + typeOf.has(s.id)
  const empDe = (s) => (s === spot ? empReelle : empreinte(sessions.filter((x) => x.spot === s)))

  async function enregistrer(e) {
    e.preventDefault()
    if (!motif.trim()) return
    try {
      onJournal(await saveDecision({
        spot, decision: choix, motif: motif.trim(), cas, initialH: res.initialH, corrigeH: res.corrigeH,
        anomalies, empreinte: empreinte(vue),
      }))
      setMotif('')
      setErreur('')
    } catch {
      setErreur("Décision non enregistrée : le stockage de cet appareil est plein ou bloqué. Votre motif est conservé dans le champ.")
    }
  }

  const dBrut = ecart(res.initialH, avant.initialH)
  const dCorr = ecart(res.corrigeH, avant.corrigeH)

  return (
    <section className="dossier" aria-labelledby="dd-titre">
      <h2 id="dd-titre">Peut-on se fier au chiffre de {spot} ?</h2>
      {cas && <p><Pastille>Cas rejoué : {CAS[cas].titre}</Pastille></p>}

      <div className="comparaison">
        <p>
          <span className="sr-only">Calcul brut : </span>
          <Chiffre nombre={res.initialH} unite="h brutes" ton={res.anomalies ? 'signal' : undefined} />
        </p>
        <span className="fleche" aria-hidden="true">→</span>
        <p>
          <span className="sr-only">Estimé après correction : </span>
          <Chiffre nombre={res.corrigeH} unite="h après correction" ton="donnee" />
        </p>
        <span className="barre-trait" aria-hidden="true">
          <span style={{ '--part': Math.min(res.initialH, res.corrigeH) / max }} />
          {res.anomalies > 0 && <span style={{ '--part': Math.abs(res.initialH - res.corrigeH) / max }} />}
        </span>
      </div>
      <p>
        {res.anomalies > 0
          ? `${res.anomalies} anomalie(s) : ${res.ecartees} session(s) écartée(s)` +
            (res.imputees ? `, ${res.imputees} complétée(s) par la durée médiane (${res.medianeMin} min).` : '.') +
            ' Ouvrez la preuve pour voir lesquelles et pourquoi.'
          : 'Aucune anomalie détectée : le chiffre brut est égal au chiffre corrigé. Rejouez un cas pour mettre le contrôle à l’épreuve.'}
      </p>
      {enVigueur ? (
        <p className="retour">
          Décision en vigueur pour {spot} : <strong>{libelleDecision(enVigueur.decision)}</strong> ({formatLocal(enVigueur.date)},
          « {enVigueur.motif} »). Le chiffre affiché en haut de page est le chiffre{' '}
          {enVigueur.decision === 'corrige' ? 'corrigé' : 'brut, signalé à vérifier'}.
        </p>
      ) : avant.anomalies > 0 && (
        <p className="alerte">
          Aucune décision pour {spot} : le haut de page affiche le chiffre brut, signalé « à trancher ». La correction
          est proposée, jamais imposée.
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

          <fieldset className="pastilles">
            <legend>Rejouer un cas d’incohérence sur ces données</legend>
            <label>
              <input type="radio" name="cas" checked={!cas} onChange={() => setCas(null)} />
              Données réelles
            </label>
            {Object.entries(CAS).map(([k, c]) => (
              <label key={k}>
                <input type="radio" name="cas" checked={cas === k} onChange={() => setCas(k)} />
                {c.titre}
              </label>
            ))}
          </fieldset>
          {cas && (
            <div className="retour apparait" role="status">
              <p>{CAS[cas].recit} Une copie d’une session valide de {spot} est ajoutée, marquée « rejouée » dans le tableau.</p>
              <p>
                Calcul brut : <strong>{avant.initialH} h → {res.initialH} h</strong> ({signe(dBrut)} h). Estimé après
                correction : <strong>{avant.corrigeH} h → {res.corrigeH} h</strong> ({signe(dCorr)} h).{' '}
                {dCorr === 0
                  ? 'Le contrôle écarte la session fautive : le chiffre corrigé ne bouge pas.'
                  : `Le calcul brut compte 0 min pour une session sans fin ; le contrôle lui donne la durée médiane du spot (${res.medianeMin} min).`}
              </p>
            </div>
          )}

          <p>{vue.length} sessions sources, dont {anomalies.length} anomalie(s) surlignée(s) en corail.</p>
          <div className="cadre-tableau" tabIndex={0} role="region" aria-label="Sessions sources (tableau défilable)"><table>
            <caption>Sessions sources de {spot}{cas ? ', avec le cas rejoué' : ''}</caption>
            <thead>
              <tr><th scope="col">Id</th><th scope="col">Surfeur</th><th scope="col">Début</th><th scope="col" className="nombre">Durée (min)</th><th scope="col">Contrôle</th></tr>
            </thead>
            <tbody>
              {/* Cas rejoué puis anomalies en tête : la preuve se lit sans faire défiler 25 lignes. */}
              {vue.toSorted((a, b) => rang(b) - rang(a)).map((s) => (
                <tr key={s.id} className={typeOf.has(s.id) ? 'ligne-signal' : ''}>
                  <td>{s.id} {s.id.startsWith('rejeu') && <Pastille bleue>rejouée</Pastille>}</td>
                  <td>{s.pseudo}</td>
                  <td>{s.debut ? formatLocal(s.debut) : '—'}</td>
                  <td className="nombre">{s.debut && s.fin ? dureeMinutes(s) : '—'}</td>
                  <td>{typeOf.has(s.id) ? <Pastille>{TYPES[typeOf.get(s.id)]}</Pastille> : <Pastille neutre>ok</Pastille>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>

          {anomalies.length === 0 ? (
            <p>Aucune incohérence sur ces données, donc aucune décision à prendre. Rejouez un cas ci-dessus.</p>
          ) : (<>
            <form onSubmit={enregistrer}>
              <fieldset className="pastilles">
                <legend>Votre décision sur {res.initialH} h → {res.corrigeH} h{cas ? ' (cas rejoué)' : ''}</legend>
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
            <p>
              {cas
                ? 'Sur un cas rejoué, la décision est gardée au journal mais ne touche pas le chiffre réel.'
                : 'La décision s’applique au chiffre du haut de page tant que les sessions de ce spot ne changent pas.'}
            </p>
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
                <br />
                <small>
                  {statut(d, fiables, empDe(d.spot))}
                  {d.anomalies && ` · ${d.anomalies.length} anomalie(s) : ${[...new Set(d.anomalies.map((a) => TYPES[a.type]?.split(' :')[0]))].join(', ')}`}
                  {d.sceau && <> · sceau <code>{d.sceau.slice(0, 12)}</code></>}
                </small>
              </li>
            ))}
          </ol>
          {rupture >= journal.length ? (
            <p className="alerte" role="alert">
              Une ou plusieurs décisions ont été retirées à la fin du journal : le compteur gardé à part ne correspond plus.
              Les décisions restantes sont intactes et pilotent toujours le chiffre.
            </p>
          ) : rupture >= 0 ? (
            <p className="alerte" role="alert">
              Rupture du sceau à la décision n° {rupture + 1} : elle, ou celle d’avant, a été modifiée ou retirée
              après coup. Les décisions à partir de celle-ci ne pilotent plus le chiffre affiché.
            </p>
          ) : (
            <p><small>
              Chaque décision est scellée (SHA-256 de son contenu et du sceau précédent), vérifié à chaque affichage.
              Une décision modifiée ou retirée après coup casse la chaîne. C’est un témoin d’altération, pas un coffre-fort :
              tout reste sur cet appareil, et qui efface le journal avec son compteur ne laisse pas de trace.
            </small></p>
          )}
        </>
      )}
    </section>
  )
}
