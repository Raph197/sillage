import { useMemo, useState } from 'react'
import seed from '../data/sessions.seed.json'
import { loadSessions } from '../store/sessions.js'
import DataDetective from '../features/surfrider/DataDetective.jsx'
import { resumeParSpot, toCsv } from '../features/surfrider/analyse.js'
import { Barres, Bouton, Chiffres, Pastille } from '../design/composants.jsx'

const arrondi = (n) => Math.round(n * 10) / 10

export default function Surfrider() {
  const miennes = useMemo(loadSessions, [])
  const sessions = useMemo(() => [...seed, ...miennes], [miennes])
  const resume = resumeParSpot(sessions)
  const [spot, setSpot] = useState('La Torche')
  const total = arrondi(resume.reduce((n, r) => n + r.heures, 0))
  const ecartees = resume.reduce((n, r) => n + r.ecartees, 0)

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
        { libelle: 'heures d’exposition, après contrôle', nombre: total, ton: 'donnee' },
        { libelle: 'sessions reçues', nombre: sessions.length },
        { libelle: 'sessions écartées par le contrôle', nombre: ecartees, ton: ecartees ? 'signal' : undefined },
      ]} />

      <p className="cle" aria-hidden="true">
        <span className="cle-donnee">heures retenues</span>
        <span className="cle-signal">écart retiré par le contrôle</span>
      </p>
      <Barres
        titre="Exposition par spot"
        colonne="Spot"
        unite="Heures"
        autres={[
          { titre: 'Sessions', valeur: (l) => l.sessions },
          { titre: 'Écartées', valeur: (l) => l.ecartees },
        ]}
        lignes={resume.map((r) => ({
          ...r, cle: r.spot, libelle: r.spot, valeur: r.heures,
          signal: r.ecartees ? Math.max(0, arrondi(r.heuresBrutes - r.heures)) : 0,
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
      <DataDetective key={spot} sessions={sessions} spot={spot} />
    </>
  )
}
