import { describe, it, expect } from 'vitest'
import { routes, titrePage } from '../src/routes.jsx'

describe('titrePage', () => {
  it("donne un titre d'onglet propre à chaque page", () => {
    expect(titrePage('/')).toBe('Sillage — le carnet des surfeurs')
    expect(titrePage('/surfrider')).toBe('Espace Surfrider · Sillage')
  })
  it('une adresse inconnue prend le titre de la page introuvable', () => {
    expect(titrePage('/nimporte-quoi')).toBe('Page introuvable · Sillage')
  })
  it('toutes les routes sauf l’accueil ont un titre', () => {
    expect(routes.filter((r) => r.path !== '/' && !r.titre)).toEqual([])
  })
})
