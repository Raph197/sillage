import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Session from './pages/Session.jsx'
import Debrief from './pages/Debrief.jsx'
import Affiche from './pages/Affiche.jsx'
import Surfrider from './pages/Surfrider.jsx'
import Sonde from './pages/Sonde.jsx'
import Mentions from './pages/Mentions.jsx'
import Confidentialite from './pages/Confidentialite.jsx'
import Traversee from './pages/Traversee.jsx'
import Stats from './pages/Stats.jsx'
import Coulisses from './pages/Coulisses.jsx'
import NotFound from './pages/NotFound.jsx'

// Propriétaire : P1. `nav` = libellé dans la navigation (absent = pas affiché) ; `titre` = titre de l'onglet.
export const routes = [
  { path: '/', element: <Home />, nav: 'Accueil', titre: null },
  { path: '/session', element: <Session />, nav: 'Session', titre: 'Session' },
  { path: '/debrief', element: <Debrief />, titre: 'Débrief' },
  { path: '/affiche', element: <Affiche />, nav: 'Affiche', titre: 'Votre affiche' },
  { path: '/surfrider', element: <Surfrider />, nav: 'Surfrider', titre: 'Espace Surfrider' },
  { path: '/sonde', element: <Sonde />, nav: 'Sonde', titre: 'Veilleuse de La Torche' },
  { path: '/traversee', element: <Traversee />, nav: 'Traversée', titre: 'Traversée sous la Manche' },
  { path: '/coulisses', element: <Coulisses />, titre: 'Les coulisses' },
  { path: '/mentions', element: <Mentions />, titre: 'Mentions légales' },
  { path: '/confidentialite', element: <Confidentialite />, titre: 'Confidentialité' },
  { path: '/stats', element: <Stats />, nav: 'Stats', titre: 'Statistiques' },
  { path: '*', element: <NotFound />, titre: 'Page introuvable' },
]

const TITRE_SITE = 'Sillage — le carnet des surfeurs'
export const titrePage = (pathname) => {
  const r = routes.find((x) => x.path === pathname) ?? routes.at(-1)
  return r.titre ? `${r.titre} · Sillage` : TITRE_SITE
}

export default function AppRoutes() {
  return (
    <Routes>
      {routes.map((r) => (
        <Route key={r.path} path={r.path} element={r.element} />
      ))}
    </Routes>
  )
}
