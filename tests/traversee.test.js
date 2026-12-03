import { describe, it, expect, vi } from 'vitest'
import { etatA, PHASES, DUREE } from '../src/features/traversee/evenements.js'
import { fetchSimule, reseauReel } from '../src/features/traversee/reseau.js'
import { QUESTIONS, EQUIPES, noter } from '../src/features/traversee/questions.js'
import { OBSERVATIONS, PRODUITS, validateSession } from '../src/contracts/session.js'
import { FREQUENTATION } from '../src/features/session/chrono.js'
import { traduire } from '../src/i18n/index.jsx'
import fr from '../src/i18n/fr.json'
import en from '../src/i18n/en.json'
import { routes } from '../src/routes.jsx'

describe('chronologie de la traversée', () => {
  it('enchaîne remous → tunnel → contrôle britannique → retour français → pause famille → arrivée', () => {
    expect(PHASES.map((p) => p.phase)).toEqual(['depart', 'remous', 'mer', 'tunnel', 'controle', 'retour', 'pause', 'arrivee'])
    expect(etatA(13)).toMatchObject({ phase: 'remous', secousse: true, theme: 'clair', langue: 'fr', reseau: 'faible' })
    expect(etatA(50)).toMatchObject({ phase: 'tunnel', theme: 'sombre', langue: 'fr', secousse: false, reseau: 'coupe' })
    expect(etatA(90)).toMatchObject({ phase: 'controle', theme: 'clair', langue: 'en', reseau: 'coupe' })
    expect(etatA(110)).toMatchObject({ phase: 'retour', langue: 'fr' })
    expect(etatA(200)).toMatchObject({ phase: 'pause', langue: 'fr', theme: 'clair', reseau: 'coupe' })
    expect(etatA(DUREE + 60)).toMatchObject({ phase: 'arrivee', reseau: 'bon', langue: 'fr', theme: 'clair' })
  })
  it('les bornes basculent à la seconde exacte', () => {
    expect(etatA(29).phase).toBe('mer')
    expect(etatA(30).phase).toBe('tunnel')
    expect(etatA(0).phase).toBe('depart')
  })
  it('dure quelques minutes, avec des phases dans l’ordre', () => {
    expect(DUREE).toBeGreaterThanOrEqual(120)
    expect(DUREE).toBeLessThanOrEqual(600)
    PHASES.slice(1).forEach((p, i) => expect(p.debut).toBeGreaterThan(PHASES[i].debut))
  })
})

describe('réseau simulé', () => {
  it('bon : le vrai fetch, sans enveloppe', () => {
    const reel = vi.fn()
    expect(fetchSimule(reel, 'bon')).toBe(reel)
  })
  it('coupé : échoue tout de suite comme un réseau absent, sans appeler le réseau', async () => {
    const reel = vi.fn()
    await expect(fetchSimule(reel, 'coupe')('/api/x')).rejects.toBeInstanceOf(TypeError)
    expect(reel).not.toHaveBeenCalled()
  })
  it('faible : répond après la latence', async () => {
    vi.useFakeTimers()
    const reel = vi.fn(() => Promise.resolve('ok'))
    const p = fetchSimule(reel, 'faible', 1000)('/api/x')
    await vi.advanceTimersByTimeAsync(999)
    expect(reel).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    await expect(p).resolves.toBe('ok')
    vi.useRealTimers()
  })
  it('faible : un délai max (AbortSignal) l’emporte sur la latence, pour basculer en repli', async () => {
    vi.useFakeTimers()
    const reel = vi.fn(() => Promise.resolve('ok'))
    const c = new AbortController()
    const p = fetchSimule(reel, 'faible', 6000)('/api/x', { signal: c.signal })
    c.abort(new Error('trop lent'))
    await expect(p).rejects.toThrow('trop lent')
    await vi.advanceTimersByTimeAsync(6000)
    expect(reel).not.toHaveBeenCalled()
    vi.useRealTimers()
  })
  it('réseau réel : hors ligne, 2G, ou bon', () => {
    expect(reseauReel({ onLine: false })).toBe('coupe')
    expect(reseauReel({ onLine: true, connection: { effectiveType: '2g' } })).toBe('faible')
    expect(reseauReel({ onLine: true, connection: { effectiveType: '4g' } })).toBe('bon')
    expect(reseauReel({ onLine: true })).toBe('bon')
  })
})

describe('traductions', () => {
  it('fr et en ont exactement les mêmes clés, sans valeur vide', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort())
    for (const v of [...Object.values(fr), ...Object.values(en)]) expect(v.trim()).not.toBe('')
  })
  it('les mêmes {trous} dans les deux langues', () => {
    const trous = (s) => (s.match(/\{\w+\}/g) ?? []).sort()
    for (const k of Object.keys(fr)) expect(trous(en[k]), k).toEqual(trous(fr[k]))
  })
  it('chaque page de la navigation, phase et libellé de session a sa traduction', () => {
    const cles = [
      ...routes.filter((x) => x.nav).map((r) => `nav.${r.path}`),
      ...PHASES.flatMap((p) => [`phase.${p.phase}`, `frise.${p.phase}.titre`, `frise.${p.phase}.effet`]),
      ...OBSERVATIONS.map((k) => `obs.${k}`), ...PRODUITS.map((k) => `prod.${k}`), ...FREQUENTATION.map((k) => `freq.${k}`),
      ...EQUIPES.map((k) => `quiz.equipe.${k}`),
      ...validateSession({}).map((p) => `valid.${p}`), 'valid.fin avant début',
    ]
    for (const k of cles) expect(en[k], k).toBeTruthy()
  })
  it('remplit les trous et retombe sur le français puis sur la clé', () => {
    expect(traduire('en', 'quiz.progression', { n: 2, total: 10 })).toBe('Question 2 of 10')
    expect(traduire('xx', 'quiz.progression', { n: 2, total: 10 })).toBe('Question 2 sur 10')
    expect(traduire('en', 'cle.inconnue')).toBe('cle.inconnue')
  })
})

describe('quiz bilingue', () => {
  it('chaque question a la même structure dans les deux langues, une info et une bonne réponse valide', () => {
    for (const q of QUESTIONS) {
      expect(q.fr.options).toHaveLength(q.en.options.length)
      expect(q.fr.info && q.en.info).toBeTruthy()
      expect(q.bonne).toBeGreaterThanOrEqual(0)
      expect(q.bonne).toBeLessThan(q.fr.options.length)
    }
  })
  it('compte le score, seul', () => {
    expect(noter(QUESTIONS.map((q) => q.bonne))).toEqual([QUESTIONS.length])
    expect(noter(QUESTIONS.map((q) => (q.bonne + 1) % q.fr.options.length))).toEqual([0])
    expect(noter([])).toEqual([0])
  })
  it('compte le score par équipe, à tour de rôle', () => {
    // Équipe 0 répond aux questions 0, 2, 4… ; équipe 1 aux questions 1, 3, 5…
    const reponses = QUESTIONS.map((q, i) => (i % 2 === 0 ? q.bonne : (q.bonne + 1) % 3))
    expect(noter(reponses, 2)).toEqual([Math.ceil(QUESTIONS.length / 2), 0])
  })
})
