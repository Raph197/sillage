import { useEffect, useState } from 'react'
import { Chiffres } from '../../design/composants.jsx'

// Mesures faites dans le navigateur du visiteur, pas annoncées : cookies lisibles, domaines contactés, stockage local.
function mesurer() {
  const hotes = new Set(performance.getEntriesByType('resource').map((r) => new URL(r.name).host))
  hotes.add(location.host)
  const cles = Object.keys(localStorage)
  const octets = cles.reduce((n, k) => n + k.length + (localStorage.getItem(k) ?? '').length, 0) * 2
  return {
    cookies: document.cookie ? document.cookie.split(';').length : 0,
    hotes: [...hotes],
    cles: cles.length,
    octets,
  }
}

export default function PreuveDirecte() {
  const [m, setM] = useState(null)
  useEffect(() => { setM(mesurer()) }, [])
  if (!m) return null
  return (
    <section className="panneau" aria-labelledby="titre-preuve">
      <h2 id="titre-preuve">Preuve en direct, dans votre navigateur</h2>
      <p>Ces chiffres sont lus à l’instant sur votre appareil, ils ne sont pas écrits à l’avance.</p>
      <Chiffres items={[
        { libelle: 'cookies lisibles', nombre: m.cookies, ton: m.cookies ? 'signal' : 'donnee' },
        { libelle: 'domaines contactés', nombre: m.hotes.length, ton: m.hotes.length > 1 ? 'signal' : 'donnee' },
        { libelle: 'entrées de stockage local', nombre: m.cles },
        { libelle: 'octets stockés ici', nombre: m.octets },
      ]} />
      <p>Domaines vus par cette page : <code>{m.hotes.join(', ')}</code>.</p>
    </section>
  )
}
