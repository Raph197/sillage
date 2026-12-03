import { useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import AppRoutes, { routes, titrePage } from './routes.jsx'
import { BandeauDonneesDemo, PiedDePage, SillageSvg } from './design/composants.jsx'
import { useT } from './i18n/index.jsx'
import { TraverseeProvider } from './features/traversee/contexte.jsx'
import Audience from './features/legal/Audience.jsx'
import BandeauTraversee from './features/traversee/BandeauTraversee.jsx'

function Interface() {
  const t = useT()
  const { pathname } = useLocation()
  // Titre d'onglet par page : repère pour les lecteurs d'écran, l'historique et les moteurs de recherche.
  useEffect(() => { document.title = titrePage(pathname) }, [pathname])
  return (
    <>
      <Audience />
      <a className="lien-evitement" href="#contenu">{t('skip')}</a>
      <BandeauDonneesDemo />
      <BandeauTraversee />
      <header className="entete">
        <Link to="/" className="marque" aria-label="Sillage, accueil">
          <SillageSvg />Sillage
        </Link>
        <nav aria-label="Navigation principale">
          {routes.filter((r) => r.nav && r.path !== '/').map((r) => (
            <NavLink key={r.path} to={r.path} end>{t(`nav.${r.path}`)}</NavLink>
          ))}
        </nav>
      </header>
      <main id="contenu" tabIndex={-1}>
        <AppRoutes />
      </main>
      <PiedDePage />
    </>
  )
}

export default function App() {
  return (
    <TraverseeProvider>
      <Interface />
    </TraverseeProvider>
  )
}
