import { useMemo, useState } from 'react'
import seed from '../data/sessions.seed.json'
import { loadSessions } from '../store/sessions.js'
import DataDetective from '../features/surfrider/DataDetective.jsx'
import { resumeParSpot, toCsv } from '../features/surfrider/analyse.js'

export default function Surfrider() {
  const sessions = useMemo(() => [...seed, ...loadSessions()], [])
  const resume = resumeParSpot(sessions)
  const [spot, setSpot] = useState('La Torche')

  function exporter() {
    const url = URL.createObjectURL(new Blob(['﻿' + toCsv(sessions)], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'sessions.csv' })
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <h1>Espace Surfrider</h1>
      <p role="note">Données de démonstration (synthétiques) mêlées aux sessions enregistrées sur cet appareil.</p>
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
      <DataDetective sessions={sessions} spot={spot} />
    </>
  )
}
