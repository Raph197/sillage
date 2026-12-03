import { useEffect, useMemo, useState } from 'react'
import seed from '../data/sessions.seed.json'
import { loadSessions } from '../store/sessions.js'
import { loadDecisions, verifierJournal } from '../store/decisions.js'
import DataDetective from '../features/surfrider/DataDetective.jsx'
import { decisionEnVigueur, resumeParSpot, toCsv } from '../features/surfrider/analyse.js'
import { Barres, Bouton, Chiffres, Pastille } from '../design/composants.jsx'

const arrondi = (n) => Math.round(n * 10) / 10

export default function Surfrider() {
  const miennes = useMemo(loadSessions, [])
  const sessions = useMemo(() => [...seed, ...miennes], [miennes])
  const [journal, setJournal] = useState(loadDecisions)
  // shortcut: le journal est jugé intègre pendant les quelques ms de la vérification au chargement.
  const [rupture, setRupture] = useState(-1)
  useEffect(() => {
    let actif = true
    verifierJournal(journal).then((i) => actif && setRupture(i))
    return () => { actif = false }
  }, [journal])
  // Une décision dont le sceau ne tient plus (ou qui suit une rupture) ne pilote plus le chiffre.
  const fiables = rupture < 0 ? journal : journal.slice(0, rupture)
  // Le chiffre affiché n'intègre la correction que si l'utilisateur l'a acceptée sur ces données-là.
  const resume = resumeParSpot(sessions).map((r) => {
    const d = decisionEnVigueur(fiables, r.spot, r.empreinte)
    const statut = !r.anomalies ? 'fiable' : d?.decision === 'corrige' ? 'corrigé' : d ? 'à vérifier' : 'à trancher'
    return { ...r, statut, affiche: statut === 'fiable' || statut === 'corrigé' ? r.heures : r.heuresBrutes }
  })
  const [spot, setSpot] = useState('La Torche')
  const total = arrondi(resume.reduce((n, r) => n + r.affiche, 0))
  const enAttente = resume.filter((r) => r.statut === 'à trancher' || r.statut === 'à vérifier').length

  function exporter() {
    const url = URL.createObjectURL(new Blob(['﻿' + toCsv(sessions)], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'sessions.csv' })
    a.click()
    // Révoquer tout de suite peut annuler le téléchargement (Firefox, Safari) : on attend un peu.
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  return (
    <>
      <h1>Espace Surfrider <Pastille>Données fictives</Pastille></h1>
      <p className="chapo">
        La vue de l'association : combien d'heures les surfeurs passent dans l'eau à chaque spot, donc combien ils
        sont exposés à une éventuelle pollution.
      </p>
      <p className="alerte" role="note">
        <strong>{seed.length} sessions sont fictives</strong> (données de démonstration)
        {miennes.length > 0
          ? `, ${miennes.length} viennent de cet appareil.`
          : ' ; aucune session de cet appareil pour l’instant.'}
      </p>

      <Chiffres items={[
        { libelle: 'heures d’exposition affichées', nombre: total, ton: 'donnee' },
        { libelle: 'sessions reçues', nombre: sessions.length },
        { libelle: 'spot(s) au chiffre non fiable', nombre: enAttente, ton: enAttente ? 'signal' : undefined },
      ]} />

      <p className="cle" aria-hidden="true">
        <span className="cle-donnee">heures après contrôle</span>
        <span className="cle-signal">écart en attente de votre décision</span>
      </p>
      <Barres
        titre="Exposition par spot"
        colonne="Spot"
        unite="Heures"
        autres={[
          { titre: 'Sessions', valeur: (l) => l.sessions },
          { titre: 'Anomalies', valeur: (l) => l.anomalies },
          { titre: 'Statut', valeur: (l) => l.statut.replace(' ', '\u00a0') },
        ]}
        lignes={resume.map((r) => ({
          ...r, cle: r.spot, libelle: r.spot, valeur: r.heures, texte: r.affiche,
          signal: r.statut === 'corrigé' ? 0 : Math.abs(arrondi(r.heuresBrutes - r.heures)),
        }))}
      />
      <p className="actions">
        <Bouton secondaire onClick={exporter}>Télécharger toutes les sessions (CSV)</Bouton>
      </p>

      <div className="choix-spot">
        <label>
          Spot à contrôler
          <select value={spot} onChange={(e) => setSpot(e.target.value)}>
            {resume.map((r) => <option key={r.spot}>{r.spot}</option>)}
          </select>
        </label>
      </div>
      {/* key : changer de spot repart d'un contrôle vierge (preuve fermée, rejeu effacé). */}
      <DataDetective key={spot} sessions={sessions} spot={spot} journal={journal} fiables={fiables} rupture={rupture} onJournal={setJournal} />
    </>
  )
}
