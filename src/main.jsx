import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/big-shoulders-display'
import '@fontsource-variable/jetbrains-mono'
import './design/design.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

// Hors-ligne : le service worker garde l'application en cache (production seulement).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready
      // Les fichiers déjà chargés avant l'activation du worker sont ajoutés au cache.
      const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin))
      reg.active?.postMessage({ type: 'precache', urls: [location.href, ...urls] })
    } catch {
      // Navigateur qui refuse les service workers (navigation privée…) : le site marche, sans hors-ligne.
    }
  })
}
