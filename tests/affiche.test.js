import { describe, it, expect } from 'vitest'
import { genererAffiche, saison } from '../src/features/affiche/affiche.js'
import { makeSession } from '../src/contracts/session.js'

const s = (id, debut, fin) => makeSession({ id, spot: 'La Torche', debut, fin })

describe('genererAffiche', () => {
  const sessions = [
    s('a', '2026-10-01T10:00:00Z', '2026-10-01T11:00:00Z'),
    s('b', '2026-10-05T10:00:00Z', '2026-10-05T12:00:00Z'),
    s('c', '2026-10-06T10:00:00Z', '2026-10-06T09:00:00Z'), // fin avant début
  ]
  it('est déterministe', () => {
    expect(genererAffiche(sessions)).toEqual(genererAffiche([...sessions].reverse()))
  })
  it('ignore les sessions invalides et totalise les heures', () => {
    const r = genererAffiche(sessions)
    expect(r.sessions).toBe(2)
    expect(r.heures).toBe(3)
  })
  it('gère le cas vide', () => {
    expect(genererAffiche([])).toEqual({ traits: [], heures: 0, sessions: 0, saison: '', spots: [] })
  })
  it('donne la saison et les spots de la dernière session', () => {
    const r = genererAffiche(sessions)
    expect(r.saison).toBe('Automne 2026')
    expect(r.spots).toEqual(['La Torche'])
  })
})

describe('saison', () => {
  it("l'hiver couvre décembre, janvier et février sur deux années", () => {
    expect(saison('2026-12-03T10:00:00Z')).toBe('Hiver 2026-2027')
    expect(saison('2027-01-10T10:00:00Z')).toBe('Hiver 2026-2027')
    expect(saison('2026-07-14T10:00:00Z')).toBe('Été 2026')
  })
})
