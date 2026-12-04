import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { EDITEUR, TIERS, hoteAutorise } from '../src/features/legal/tiers.js'
import { CHEMINS, enregistrer, lireStats, memoireStore, normaliserChemin, upstashStore } from '../src/features/legal/audience.js'
import { effacerDonnees, exporterDonnees } from '../src/features/legal/donnees.js'
import Confidentialite from '../src/features/legal/Confidentialite.jsx'
import Mentions from '../src/features/legal/Mentions.jsx'
import { routes } from '../src/routes.jsx'

function fichiers(dossier, sortie = []) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom)
    if (statSync(chemin).isDirectory()) fichiers(chemin, sortie)
    else if (/\.(jsx?|css|html)$/.test(nom)) sortie.push(chemin)
  }
  return sortie
}
const rendu = (c) => renderToString(createElement(MemoryRouter, null, createElement(c)))

describe('Conforme by design : aucun domaine non déclaré', () => {
  const sources = [...fichiers('src'), ...fichiers('api'), ...fichiers('public'), 'index.html']
  it('toute URL du code appartient à la liste des tiers déclarés', () => {
    const inconnus = []
    for (const f of sources) {
      for (const m of readFileSync(f, 'utf8').matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
        if (!hoteAutorise(m[1].toLowerCase())) inconnus.push(`${f} → ${m[1]}`)
      }
    }
    expect(inconnus).toEqual([])
  })
  it("le filtre refuse bien un domaine inconnu (le test n'est pas vide)", () => {
    expect(hoteAutorise('fonts.googleapis.com')).toBe(false)
    expect(hoteAutorise('xyz.upstash.io')).toBe(true)
  })
  it('aucun cookie, aucune police ni script externe dans le code', () => {
    for (const f of sources) {
      const t = readFileSync(f, 'utf8')
      // Seule PreuveDirecte.jsx lit document.cookie (pour prouver qu'il est vide) ; aucun fichier n'y écrit.
      expect(t, f).not.toMatch(f.endsWith('PreuveDirecte.jsx') ? /document\.cookie\s*=[^=]/ : /document\.cookie/)
      expect(t, f).not.toMatch(/@import\s+url\(["']?https?:/)
    }
  })
})

describe('les documents disent ce que fait le site', () => {
  it('la politique de confidentialité cite chaque service externe déclaré', () => {
    const html = rendu(Confidentialite)
    for (const t of TIERS) expect(html, t.nom).toContain(t.nom)
    expect(html).toContain('stockage local')
    expect(html).toContain('adresse IP')
  })
  it('les mentions légales annoncent des données fictives et nomment l’éditeur', () => {
    const html = rendu(Mentions)
    expect(html).toContain('fictives')
    for (const v of Object.values(EDITEUR)) expect(html, v).toContain(v)
  })
})

describe('mesure d’audience', () => {
  it('compte les pages et refuse les chemins inconnus', async () => {
    const s = memoireStore()
    const jour = new Date('2026-12-03T10:00:00Z')
    await enregistrer('/', s, jour)
    await enregistrer('/', s, jour)
    await enregistrer('/surfrider', s, jour)
    await enregistrer('/<script>', s, jour)
    const st = await lireStats(s, jour)
    expect(st).toMatchObject({ total: 4, aujourdhui: 4 })
    expect(st.parChemin['/']).toBe(2)
    expect(st.parChemin['/autre']).toBe(1)
    expect(normaliserChemin('/etc/passwd')).toBe('/autre')
  })
  it('le lendemain, le compteur du jour repart de zéro mais le total reste', async () => {
    const s = memoireStore()
    await enregistrer('/', s, new Date('2026-12-03T23:59:00Z'))
    const st = await lireStats(s, new Date('2026-12-04T00:01:00Z'))
    expect(st).toMatchObject({ total: 1, aujourdhui: 0 })
  })
  it('chaque route du site est comptée individuellement (sauf la 404)', () => {
    for (const r of routes.filter((x) => x.path !== '*')) expect(CHEMINS, r.path).toContain(r.path)
  })
  it('parle à Upstash avec le bon format de requête, sans donnée personnelle', async () => {
    const appels = []
    const faux = async (url, init) => {
      appels.push({ url, body: JSON.parse(init.body), auth: init.headers.Authorization })
      return { ok: true, json: async () => [{ result: ['3', null] }] }
    }
    const store = upstashStore({ url: 'https://exemple.upstash.io', token: 'secret' }, faux)
    await store.incr('hits:total:/')
    expect(await store.mget(['a', 'b'])).toEqual(['3', null])
    expect(appels[0]).toEqual({ url: 'https://exemple.upstash.io/pipeline', body: [['INCR', 'hits:total:/']], auth: 'Bearer secret' })
    await store.incr('hits:jour:2026-12-03', 60)
    expect(appels[2].body).toEqual([['INCR', 'hits:jour:2026-12-03'], ['EXPIRE', 'hits:jour:2026-12-03', 60]])
  })
})

describe('droits sur les données locales', () => {
  it('exporte puis efface uniquement les clés Sillage', () => {
    localStorage.setItem('sillage.sessions.v1', JSON.stringify([{ id: 1 }]))
    localStorage.setItem('sillage.prefs.v1', '{"pseudo":"a"}')
    localStorage.setItem('autre-site', 'garde')
    expect(Object.keys(exporterDonnees()).sort()).toEqual(['sillage.prefs.v1', 'sillage.sessions.v1'])
    expect(effacerDonnees()).toBe(2)
    expect(localStorage.getItem('sillage.sessions.v1')).toBeNull()
    expect(localStorage.getItem('autre-site')).toBe('garde')
  })
})
