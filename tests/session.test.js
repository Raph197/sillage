import { describe, it, expect, beforeEach } from 'vitest'
import { makeSession, validateSession, dureeMinutes } from '../src/contracts/session.js'
import { loadSessions, saveSession } from '../src/store/sessions.js'

const ok = { spot: 'La Torche', debut: '2026-12-01T08:00:00Z', fin: '2026-12-01T09:30:00Z' }

describe('session', () => {
  beforeEach(() => localStorage.clear())

  it('accepte une session valide', () => {
    expect(validateSession(makeSession(ok))).toEqual([])
    expect(dureeMinutes(makeSession(ok))).toBe(90)
  })
  it('détecte fin avant début et spot manquant', () => {
    const p = validateSession(makeSession({ debut: ok.fin, fin: ok.debut }))
    expect(p).toContain('fin avant début')
    expect(p).toContain('spot manquant')
  })
  it('enregistre sans doublon d’id', () => {
    const s = makeSession(ok)
    saveSession(s)
    saveSession({ ...s, spot: 'Hossegor' })
    expect(loadSessions()).toHaveLength(1)
    expect(loadSessions()[0].spot).toBe('Hossegor')
  })
})
