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

import { csvField } from '../src/features/surfrider/analyse.js'
import { formatLocal } from '../src/features/surfrider/format.js'
import { saveDecision, loadDecisions } from '../src/store/decisions.js'

describe('CSV', () => {
  it('protège ; guillemets et retours à la ligne', () => {
    expect(csvField('a;b')).toBe('"a;b"')
    expect(csvField('dit "oui"')).toBe('"dit ""oui"""')
    expect(csvField('simple')).toBe('simple')
    expect(csvField(null)).toBe('')
  })
  it('neutralise les formules Excel', () => {
    expect(csvField('=SOMME(A1)')).toBe("'=SOMME(A1)")
  })
})

describe('fuseau', () => {
  it('affiche en heure de Paris (UTC+1 en hiver)', () => {
    expect(formatLocal('2026-10-31T23:30:00Z')).toContain('01/11/2026')
  })
})

describe('journal', () => {
  it('donne un identifiant distinct à deux décisions rapprochées', async () => {
    localStorage.clear()
    await saveDecision({ spot: 'La Torche', decision: 'a_verifier', motif: 'a' })
    await saveDecision({ spot: 'La Torche', decision: 'a_verifier', motif: 'b' })
    const [x, y] = loadDecisions()
    expect(x.id).not.toBe(y.id)
  })
})
