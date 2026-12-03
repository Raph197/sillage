import { Link } from 'react-router-dom'
import { useT } from '../i18n/index.jsx'

// Composants de base du design system (P2). Peu de props, pas de logique métier.

export function Bouton({ secondaire, className = '', ...props }) {
  return <button type="button" className={`${secondaire ? 'bouton-secondaire' : ''} ${className}`} {...props} />
}

export function LienBouton({ secondaire, ...props }) {
  return <Link className={`bouton ${secondaire ? 'bouton-secondaire' : ''}`} {...props} />
}

// Chiffre en police mono + unité lisible.
export function Valeur({ nombre, unite }) {
  return (
    <span className="valeur">
      {nombre}
      {unite && <small>{unite}</small>}
    </span>
  )
}

export function Pastille({ bleue, children }) {
  return <span className={`pastille ${bleue ? 'pastille-bleue' : ''}`}>{children}</span>
}

export function Alerte({ children }) {
  return (
    <div className="alerte" role="status">
      <p>{children}</p>
    </div>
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
      <nav aria-label={t('foot.aria')}>
        <Link to="/mentions">{t('foot.mentions')}</Link>
        <Link to="/confidentialite">{t('foot.confidentialite')}</Link>
        <Link to="/stats">{t('foot.stats')}</Link>
      </nav>
    </footer>
  )
}
