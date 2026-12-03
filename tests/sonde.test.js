import { describe, it, expect } from 'vitest'
import { SONDE, serie, valeurA } from '../src/features/sonde/simulation.js'
import { etatMesure } from '../src/contracts/mesure.js'

describe('simulation de la bouée', () => {
  it('est déterministe : même graine, même série', () => {
    expect(serie(500, 36)).toEqual(serie(500, 36))
    expect(valeurA(10, { graine: 1 })).not.toBe(valeurA(10, { graine: 2 }))
  })
  it('reste crédible : positive, progressive, sans saut aléatoire sur 3 jours', () => {
    const v = serie(432, 432)
    expect(Math.min(...v)).toBeGreaterThanOrEqual(0)
    const sautMax = Math.max(...v.slice(1).map((x, k) => Math.abs(x - v[k])))
    // hors pics de pluie, deux relevés voisins diffèrent peu ; les pics montent en 2 relevés
    expect(sautMax).toBeLessThan(15)
    const base = v.filter((x) => x < SONDE.seuilDefaut)
    expect(base.length).toBeGreaterThan(v.length * 0.9)
  })
  it('un dépassement simulé fait passer la valeur au-dessus du seuil puis redescendre', () => {
    for (const seuil of [5, 25, 60]) {
      const pics = [{ i0: 500, amp: seuil * 1.5, immediat: true }]
      expect(valeurA(500, { pics })).toBeGreaterThanOrEqual(seuil) // quel que soit le seuil réglé
      expect(valeurA(600, { pics }) - valeurA(600)).toBeLessThan(0.5) // le pic retombe
    }
  })
  it("états : seuil inclus pour l'alerte, vigilance à 80 %", () => {
    expect(etatMesure(25, 25)).toBe('alerte')
    expect(etatMesure(20, 25)).toBe('vigilance')
    expect(etatMesure(19.9, 25)).toBe('normal')
  })
})
