import { Link } from 'react-router-dom'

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
  return (
    <div className="bandeau-demo" role="note">
      <p>Les chiffres de Sillage sont fictifs : données de démonstration, créées pour le concours.</p>
    </div>
  )
}

export function PiedDePage() {
  return (
    <footer className="pied">
      <nav aria-label="Informations légales">
        <Link to="/mentions">Mentions légales</Link>
        <Link to="/confidentialite">Confidentialité</Link>
        <Link to="/stats">Statistiques</Link>
      </nav>
    </footer>
  )
}
