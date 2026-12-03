import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // La CSP n'autorise que font-src 'self' : aucune police ne doit être inlinée en data:.
  build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  test: { environment: 'jsdom', include: ['tests/**/*.test.js'] },
})
