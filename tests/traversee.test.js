import { describe, it, expect } from 'vitest'
import { etatA, PHASES } from '../src/features/traversee/evenements.js'
import { QUESTIONS, noter } from '../src/features/traversee/questions.js'
import fr from '../src/i18n/fr.json'
import en from '../src/i18n/en.json'
import { routes } from '../src/routes.jsx'

describe('chronologie de la traversée', () => {
  it('enchaîne remous → tunnel → contrôle britannique → retour français → pause famille', () => {
    expect(PHASES.map((p) => p.phase)).toEqual(['depart', 'remous', 'mer', 'tunnel', 'controle', 'retour', 'pause'])
    expect(etatA(16)).toMatchObject({ phase: 'remous', secousse: true, theme: 'clair', langue: 'fr' })
    expect(etatA(50)).toMatchObject({ phase: 'tunnel', theme: 'sombre', langue: 'fr', secousse: false })
    expect(etatA(90)).toMatchObject({ phase: 'controle', theme: 'clair', langue: 'en' })
    expect(etatA(115)).toMatchObject({ phase: 'retour', langue: 'fr' })
    expect(etatA(500)).toMatchObject({ phase: 'pause', langue: 'fr', theme: 'clair' })
  })
  it('les bornes basculent à la seconde exacte', () => {
    expect(etatA(39).phase).toBe('mer')
    expect(etatA(40).phase).toBe('tunnel')
    expect(etatA(0).phase).toBe('depart')
  })
})

describe('traductions', () => {
  it('fr et en ont exactement les mêmes clés, sans valeur vide', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort())
    for (const v of [...Object.values(fr), ...Object.values(en)]) expect(v.trim()).not.toBe('')
  })
  it('chaque page de la navigation et chaque phase a un libellé', () => {
    for (const r of routes.filter((x) => x.nav)) expect(fr[`nav.${r.path}`], r.path).toBeTruthy()
    for (const p of PHASES) expect(en[`phase.${p.phase}`]).toBeTruthy()
  })
})

describe('quiz bilingue', () => {
  it('chaque question a la même structure dans les deux langues et une bonne réponse valide', () => {
    for (const q of QUESTIONS) {
      expect(q.fr.options).toHaveLength(q.en.options.length)
      expect(q.bonne).toBeGreaterThanOrEqual(0)
      expect(q.bonne).toBeLessThan(q.fr.options.length)
    }
  })
  it('compte le score', () => {
    expect(noter(QUESTIONS.map((q) => q.bonne))).toBe(QUESTIONS.length)
    expect(noter(QUESTIONS.map((q) => (q.bonne + 1) % 3))).toBe(0)
    expect(noter([])).toBe(0)
  })
})
