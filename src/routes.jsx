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
import NotFound from './pages/NotFound.jsx'

// Propriétaire : P1. `nav` = libellé dans la navigation (absent = pas affiché).
export const routes = [
  { path: '/', element: <Home />, nav: 'Accueil' },
  { path: '/session', element: <Session />, nav: 'Session' },
  { path: '/debrief', element: <Debrief /> },
  { path: '/affiche', element: <Affiche />, nav: 'Affiche' },
  { path: '/surfrider', element: <Surfrider />, nav: 'Surfrider' },
  { path: '/sonde', element: <Sonde />, nav: 'Sonde' },
  { path: '/traversee', element: <Traversee />, nav: 'Traversée' },
  { path: '/mentions', element: <Mentions /> },
  { path: '/confidentialite', element: <Confidentialite /> },
  { path: '/stats', element: <Stats /> },
  { path: '*', element: <NotFound /> },
]

export default function AppRoutes() {
  return (
    <Routes>
      {routes.map((r) => (
        <Route key={r.path} path={r.path} element={r.element} />
      ))}
    </Routes>
  )
}
