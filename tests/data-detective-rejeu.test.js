import { describe, it, expect } from 'vitest'
import seed from '../src/data/sessions.seed.json'
import { CAS, decisionEnVigueur, empreinte, exposition, findAnomalies, injecter } from '../src/features/surfrider/analyse.js'
import { loadDecisions, saveDecision, verifierJournal } from '../src/store/decisions.js'

const gravière = seed.filter((s) => s.spot === 'La Gravière')

describe('Data Detective : cas rejoués', () => {
  it.each(Object.keys(CAS))('le cas « %s » est détecté sous son propre type', (cas) => {
    const vue = injecter(gravière, cas)
    expect(vue).toHaveLength(gravière.length + 1)
    expect(findAnomalies(vue)).toEqual([{ id: vue.at(-1).id, type: cas }])
  })
  it("sur La Torche, le doublon rejoué copie une session qui n'était pas déjà doublée", () => {
    const torche = seed.filter((s) => s.spot === 'La Torche')
    const copie = injecter(torche, 'doublon').at(-1)
    expect(torche.filter((s) => s.pseudo === copie.pseudo && s.debut === copie.debut)).toHaveLength(1)
  })
  it('écarte doublon, horloge et chrono : le chiffre corrigé ne bouge pas', () => {
    const base = exposition(gravière)
    for (const cas of ['doublon', 'fin_avant_debut', 'duree_aberrante']) {
      const e = exposition(injecter(gravière, cas))
      expect(e.corrigeH).toBe(base.corrigeH)
      expect(e.initialH).not.toBe(base.initialH)
    }
  })
  it('complète une heure manquante par la médiane : le corrigé dépasse le brut', () => {
    const base = exposition(gravière)
    const e = exposition(injecter(gravière, 'manquante'))
    expect(e.initialH).toBe(base.initialH)
    expect(e.imputees).toBe(1)
    expect(e.corrigeH).toBeCloseTo(base.corrigeH + e.medianeMin / 60, 0)
  })
  it("l'empreinte change dès que les données changent", () => {
    expect(empreinte(gravière)).toBe(empreinte([...gravière]))
    expect(empreinte(injecter(gravière, 'doublon'))).not.toBe(empreinte(gravière))
  })
  it("une décision ne s'applique qu'aux données sur lesquelles elle a été prise, hors cas rejoué", () => {
    const j = [
      { spot: 'X', empreinte: 'a', decision: 'corrige' },
      { spot: 'X', empreinte: 'a', decision: 'a_verifier', cas: 'doublon' },
      { spot: 'X', empreinte: 'b', decision: 'a_verifier' },
    ]
    expect(decisionEnVigueur(j, 'X', 'a')).toBe(j[0])
    expect(decisionEnVigueur(j, 'X', 'c')).toBeUndefined()
  })
})

describe('Data Detective : journal scellé', () => {
  it('détecte un motif modifié après coup', async () => {
    localStorage.clear()
    localStorage.setItem('sillage.decisions.v1', JSON.stringify([{ spot: 'X', decision: 'corrige', motif: 'ancien' }]))
    await saveDecision({ spot: 'X', decision: 'corrige', motif: 'un' })
    await saveDecision({ spot: 'X', decision: 'a_verifier', motif: 'deux' })
    expect(await verifierJournal()).toBe(-1)
    const j = loadDecisions()
    j[1].motif = 'falsifié'
    expect(await verifierJournal(j)).toBe(1)
    expect(await verifierJournal([j[0], j[2]])).toBe(1) // décision du milieu retirée
  })
  it('détecte le retrait de la dernière décision, et le garde signalé ensuite', async () => {
    localStorage.clear()
    await saveDecision({ spot: 'X', decision: 'corrige', motif: 'un' })
    await saveDecision({ spot: 'X', decision: 'corrige', motif: 'deux' })
    const j = loadDecisions()
    expect(await verifierJournal(j.slice(0, 1))).toBe(1)
    localStorage.setItem('sillage.decisions.v1', JSON.stringify(j.slice(0, 1)))
    await saveDecision({ spot: 'X', decision: 'corrige', motif: 'trois' })
    expect(await verifierJournal()).toBe(2) // le compteur cumulé reste en avance : l'alerte persiste
  })
})
