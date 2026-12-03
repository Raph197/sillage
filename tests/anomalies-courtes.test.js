import { describe, it, expect } from 'vitest'
import { makeSession } from '../src/contracts/session.js'
import { findAnomalies, resumeParSpot } from '../src/features/surfrider/analyse.js'

const s = (id, debut, fin, extra = {}) => makeSession({ id, spot: 'X', pseudo: id, debut, fin, ...extra })

describe('Data Detective : sessions très courtes', () => {
  it("ne signale pas une session de 20 secondes", () => {
    expect(findAnomalies([s('a', '2026-10-01T10:00:00.000Z', '2026-10-01T10:00:20.000Z')])).toEqual([])
  })
  it('signale toujours fin = début, fin avant début, durée aberrante et doublon', () => {
    const r = findAnomalies([
      s('zero', '2026-10-01T10:00:00.000Z', '2026-10-01T10:00:00.000Z'),
      s('inverse', '2026-10-01T10:00:00.000Z', '2026-10-01T09:00:00.000Z'),
      s('long', '2026-10-01T10:00:00.000Z', '2026-10-01T19:00:00.000Z'),
      s('d1', '2026-10-02T10:00:00.000Z', '2026-10-02T11:00:00.000Z'),
      s('d1', '2026-10-02T10:00:00.000Z', '2026-10-02T11:00:00.000Z', { id: 'd1bis' }),
      s('invalide', null, null),
    ])
    expect(r.map((a) => [a.id, a.type])).toEqual([
      ['zero', 'fin_avant_debut'],
      ['inverse', 'fin_avant_debut'],
      ['long', 'duree_aberrante'],
      ['d1bis', 'doublon'],
      ['invalide', 'fin_avant_debut'],
    ])
  })
  it('regroupe par spot en temps linéaire (20 000 sessions en moins de 500 ms)', () => {
    const grand = Array.from({ length: 20000 }, (_, i) =>
      s(`g${i}`, '2026-10-01T10:00:00.000Z', '2026-10-01T11:00:00.000Z', { spot: `S${i % 4}`, pseudo: `p${i}` }))
    const t0 = performance.now()
    expect(resumeParSpot(grand)).toHaveLength(4)
    expect(performance.now() - t0).toBeLessThan(500)
  })
})
