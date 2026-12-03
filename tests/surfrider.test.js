import { describe, it, expect } from 'vitest'
import seed from '../src/data/sessions.seed.json'
import { findAnomalies, exposition, resumeParSpot, toCsv } from '../src/features/surfrider/analyse.js'
import { fetchConditions } from '../src/features/conditions/conditions.js'

const torche = seed.filter((s) => s.spot === 'La Torche')

describe('Data Detective', () => {
  it('détecte les 5 anomalies injectées sur La Torche, et aucune ailleurs', () => {
    const types = findAnomalies(torche).map((a) => a.type).sort()
    expect(types).toEqual(['doublon', 'doublon', 'duree_aberrante', 'fin_avant_debut', 'fin_avant_debut'])
    expect(findAnomalies(seed.filter((s) => s.spot !== 'La Torche'))).toEqual([])
  })
  it('le chiffre corrigé diffère du chiffre initial', () => {
    const e = exposition(torche)
    expect(e.ecartees).toBe(5)
    expect(e.corrigeH).toBeGreaterThan(0)
    expect(e.corrigeH).not.toBe(e.initialH)
  })
  it('résume par spot et exporte en CSV', () => {
    expect(resumeParSpot(seed).length).toBe(8)
    expect(toCsv(seed).split('\n')).toHaveLength(seed.length + 1)
  })
})

describe('conditions', () => {
  it('utilise le repli figé si le réseau échoue', async () => {
    const c = await fetchConditions('torche', () => Promise.reject(new Error('hors-ligne')))
    expect(c.repli).toBe(true)
    expect(c.wave_height).toBeTypeOf('number')
  })
  it('retourne null pour un spot inconnu hors-ligne', async () => {
    expect(await fetchConditions('xx', () => Promise.reject(new Error('x')))).toBeNull()
  })
})
