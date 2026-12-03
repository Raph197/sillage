import { useMemo, useState } from 'react'
import seed from '../data/sessions.seed.json'
import { loadSessions } from '../store/sessions.js'
import DataDetective from '../features/surfrider/DataDetective.jsx'
import { resumeParSpot, toCsv } from '../features/surfrider/analyse.js'

export default function Surfrider() {
  const miennes = useMemo(loadSessions, [])
  const sessions = useMemo(() => [...seed, ...miennes], [miennes])
  const resume = resumeParSpot(sessions)
  const [spot, setSpot] = useState('La Torche')

  function exporter() {
    const url = URL.createObjectURL(new Blob(['﻿' + toCsv(sessions)], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'sessions.csv' })
    a.click()
    // Révoquer tout de suite peut annuler le téléchargement (Firefox, Safari) : on attend un peu.
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  return (
    <>
      <h1>Espace Surfrider</h1>
      <p>
        Vue collective pour l'association : combien d'heures les surfeurs passent dans l'eau à chaque spot, donc
        combien ils sont exposés à une éventuelle pollution.
      </p>
      <p role="note">
        <strong>{seed.length} sessions de démonstration (fictives)</strong>
        {miennes.length > 0
          ? ` et ${miennes.length} session(s) enregistrée(s) sur cet appareil.`
          : ' ; aucune session enregistrée sur cet appareil pour l’instant.'}
      </p>
      <div className="cadre-tableau" tabIndex={0} role="region" aria-label="Tableau défilable"><table>
        <caption>Exposition par spot (chiffres corrigés)</caption>
        <thead>
          <tr><th>Spot</th><th>Sessions</th><th>Heures</th><th>Écartées</th></tr>
        </thead>
        <tbody>
          {resume.map((r) => (
            <tr key={r.spot}>
              <td>{r.spot}</td><td>{r.sessions}</td><td>{r.heures}</td><td>{r.ecartees}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <button type="button" onClick={exporter}>Exporter en CSV</button>

      <label>
        Spot à contrôler{' '}
        <select value={spot} onChange={(e) => setSpot(e.target.value)}>
          {resume.map((r) => <option key={r.spot}>{r.spot}</option>)}
        </select>
      </label>
      {/* key : changer de spot repart d'un contrôle vierge (preuve fermée, rejeu effacé). */}
      <DataDetective key={spot} sessions={sessions} spot={spot} />
    </>
  )
}
