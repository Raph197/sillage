// Partage par simples liens : aucun script de réseau social n'est chargé avant le clic.
const RESEAUX = [
  { nom: 'Facebook', href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { nom: 'LinkedIn', href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
  { nom: 'Bluesky', href: (u, t) => `https://bsky.app/intent/compose?text=${encodeURIComponent(`${t} ${u}`)}` },
]

export default function BoutonsPartage({ texte = 'Ma saison de surf, en affiche, sur Sillage', url = location.origin }) {
  return (
    <div className="partage">
      <h2>Partager Sillage</h2>
      <p className="legende">Ces liens ouvrent le réseau choisi dans un nouvel onglet. Rien n'est envoyé avant votre clic.</p>
      <ul className="liste-nue">
        {RESEAUX.map((r) => (
          <li key={r.nom}>
            <a className="bouton bouton-secondaire" href={r.href(url, texte)} target="_blank" rel="noopener noreferrer">
              Partager sur {r.nom}<span className="sr-only"> (nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
