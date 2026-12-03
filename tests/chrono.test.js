import { describe, it, expect } from 'vitest'
import { formatChrono, secondesEcoulees } from '../src/features/session/chrono.js'

describe('chrono', () => {
  it('formate heures, minutes, secondes', () => {
    expect(formatChrono(0)).toBe('00:00:00')
    expect(formatChrono(3725)).toBe('01:02:05')
  })
  it('calcule depuis le début, jamais négatif', () => {
    const debut = '2026-10-01T10:00:00.000Z'
    expect(secondesEcoulees(debut, new Date('2026-10-01T10:01:30.000Z').getTime())).toBe(90)
    expect(secondesEcoulees(debut, new Date('2026-10-01T09:00:00.000Z').getTime())).toBe(0)
  })
})
