import { Link } from 'react-router-dom'
import { useT } from '../i18n/index.jsx'

// Composants de base du design system (P2). Peu de props, pas de logique métier.
// Règles visuelles : docs/DIRECTION_ARTISTIQUE.md.

export function Bouton({ secondaire, className = '', ...props }) {
  return <button type="button" className={`${secondaire ? 'bouton-secondaire' : ''} ${className}`} {...props} />
}

export function LienBouton({ secondaire, ...props }) {
  return <Link className={`bouton ${secondaire ? 'bouton-secondaire' : ''}`} {...props} />
}

// Chiffre en police mono + unité lisible (données courantes).
export function Valeur({ nombre, unite }) {
  return (
    <span className="valeur">
      {nombre}
      {unite && <small>{unite}</small>}
    </span>
  )
}

// Chiffre-clé composé en très grand. `ton` : 'signal' (corail : anomalie, alerte) ou 'donnee' (bleu).
export function Chiffre({ nombre, unite, ton }) {
  return (
    <span className={`chiffre ${ton ? `chiffre-${ton}` : ''}`}>
      {nombre}
      {unite && <small>{unite}</small>}
    </span>
  )
}

// Rangée de chiffres-clés : [{ libelle, nombre, unite, ton }].
export function Chiffres({ items }) {
  return (
    <dl className="chiffres">
      {items.map((c) => (
        <div key={c.libelle}>
          <dt>{c.libelle}</dt>
          <dd><Chiffre nombre={c.nombre} unite={c.unite} ton={c.ton} /></dd>
        </div>
      ))}
    </dl>
  )
}

// Tableau à barres : la donnée reste lisible en texte (accessible), la barre la rend visible d'un coup d'œil.
// lignes : [{ cle, libelle, valeur, signal? }] ; `signal` = part écartée, dessinée en corail à la suite.
export function Barres({ titre, colonne, unite = '', lignes, autres = [] }) {
  const max = Math.max(1, ...lignes.map((l) => l.valeur + (l.signal ?? 0)))
  return (
    <div className="cadre-tableau" tabIndex={0} role="region" aria-label={`${titre} (tableau défilable)`}>
      <table className="barres">
        <caption>{titre}</caption>
        <thead>
          <tr>
            <th scope="col">{colonne}</th>
            {autres.map((a) => <th key={a.titre} scope="col" className="nombre">{a.titre}</th>)}
            <th scope="col" className="nombre">{unite || 'Valeur'}</th>
            <th scope="col"><span className="sr-only">Barre</span></th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.cle ?? l.libelle} className={l.signal ? 'ligne-signal' : ''}>
              <th scope="row">{l.libelle}</th>
              {autres.map((a) => <td key={a.titre} className="nombre">{a.valeur(l)}</td>)}
              <td className="nombre">{l.valeur}</td>
              <td className="barre" aria-hidden="true">
                <span className="barre-trait">
                  <span style={{ '--part': l.valeur / max }} />
                  {l.signal > 0 && <span style={{ '--part': l.signal / max }} />}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Pastille({ bleue, neutre, children }) {
  return <span className={`pastille ${bleue ? 'pastille-bleue' : ''} ${neutre ? 'pastille-neutre' : ''}`}>{children}</span>
}

export function Alerte({ children }) {
  return (
    <div className="alerte" role="status">
      <p>{children}</p>
    </div>
  )
}

// Le sillage : deux traits d'encre en surimpression. Petit pour le logotype, grand pour l'accueil.
export function SillageSvg({ className, ...props }) {
  return (
    <svg className={className} viewBox="0 0 120 40" aria-hidden="true" focusable="false" {...props}>
      <path d="M4 20 C24 4 38 34 62 16 S100 6 116 18" fill="none" stroke="#1f3aff" strokeWidth="8" strokeLinecap="round" />
      <path d="M4 30 C26 14 42 40 66 26 S102 18 116 28" fill="none" stroke="#ff5b49" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

// Monté une seule fois dans App.jsx (P1) : visible sur toutes les routes.
export function BandeauDonneesDemo() {
  const t = useT()
  return (
    <aside className="bandeau-demo" aria-label="Données de démonstration">
      <p>{t('demo')}</p>
    </aside>
  )
}

export function PiedDePage() {
  const t = useT()
  return (
    <footer className="pied">
      <p>Sillage</p>
      <nav aria-label={t('foot.aria')}>
        <Link to="/mentions">{t('foot.mentions')}</Link>
        <Link to="/confidentialite">{t('foot.confidentialite')}</Link>
        <Link to="/stats">{t('foot.stats')}</Link>
      </nav>
    </footer>
  )
}
