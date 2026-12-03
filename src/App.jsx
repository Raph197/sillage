import { NavLink } from 'react-router-dom'
import AppRoutes, { routes } from './routes.jsx'
import { BandeauDonneesDemo, PiedDePage } from './design/composants.jsx'

export default function App() {
  return (
    <>
      <a className="lien-evitement" href="#contenu">Aller au contenu</a>
      <BandeauDonneesDemo />
      <nav aria-label="Navigation principale">
        {routes.filter((r) => r.nav).map((r) => (
          <NavLink key={r.path} to={r.path} end>{r.nav}</NavLink>
        ))}
      </nav>
      <main id="contenu" tabIndex={-1}>
        <AppRoutes />
      </main>
      <PiedDePage />
    </>
  )
}
