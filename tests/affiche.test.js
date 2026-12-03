import { describe, it, expect } from 'vitest'
import { genererAffiche } from '../src/features/affiche/affiche.js'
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
    expect(genererAffiche([])).toEqual({ traits: [], heures: 0, sessions: 0 })
  })
})
