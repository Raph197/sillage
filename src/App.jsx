import { Link } from 'react-router-dom'
import AppRoutes, { routes } from './routes.jsx'

export default function App() {
  return (
    <>
      <nav aria-label="Navigation principale">
        {routes.filter((r) => r.nav).map((r) => (
          <Link key={r.path} to={r.path}>{r.nav}</Link>
        ))}
      </nav>
      <main>
        <AppRoutes />
      </main>
    </>
  )
}
