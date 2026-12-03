import { describe, it, expect } from 'vitest'
import { scanText } from '../.claude/skills/greenskill-analyser/scripts/scan.mjs'
import { bench } from '../.claude/skills/greenskill-analyser/scripts/bench.mjs'

const ids = (code, lang = 'js') => scanText(code, lang).map((h) => `${h.id}:${h.ligne}`)

describe('GreenSkill scan', () => {
  it('trouve l’accumulation par concat (cas PapaParse) même hors boucle', () => {
    expect(ids('this.res.data = this.res.data.concat(chunk.data);')).toEqual(['M4:1'])
  })

  it('signale une recherche linéaire dans une boucle, pas en dehors', () => {
    const code = ['const a = list.find((x) => x.id === 1)', 'for (const s of sessions) {', '  if (ids.includes(s.id)) n++', '}', 'ok.includes(2)'].join('\n')
    expect(ids(code)).toEqual(['C1:3'])
  })

  it('ne compte pas le .filter qui ouvre la boucle comme une recherche dans la boucle', () => {
    expect(ids('const v = sessions.filter((s) => s.ok).map(f)')).toEqual([])
    expect(ids('const v = rows.map((r) => others.find((o) => o.id === r.id))')).toEqual(['C1:1'])
  })

  it('suit une boucle sans accolades sur la ligne suivante', () => {
    expect(ids('for (let i = 0; i < n; i++)\n  out = [...out, i]\nout.indexOf(3)')).toEqual(['M4:2'])
  })

  it('repère await dans une boucle (N+1) mais pas Promise.all', () => {
    expect(ids('for (const id of ids) {\n  const r = await fetch(url + id)\n}')).toEqual(['E2:2'])
    expect(ids('for (const g of groupes) {\n  await Promise.all(g.map(f))\n}')).toEqual([])
  })

  it('M1 : minuterie sans clearInterval, rien si nettoyée', () => {
    expect(ids('useEffect(() => { const id = setInterval(f, 1000) }, [])').map((h) => h.split(':')[0])).toContain('M1')
    expect(ids('useEffect(() => { const id = setInterval(f, 1000); return () => clearInterval(id) }, [])')).toEqual(['C5:1'])
  })

  it('C# : StringBuilder et Count() > 0', () => {
    const cs = ['string s = "";', 'foreach (var l in lignes) {', '  s += l + ";";', '}', 'if (items.Count() > 0) {}'].join('\n')
    expect(ids(cs, 'cs')).toEqual(['S1:3', 'C7:5'])
  })

  it('Python : requête dans une boucle, indentation respectée', () => {
    const py = ['for u in users:', '    r = requests.get(base + u)', 'requests.get(base)'].join('\n')
    expect(ids(py, 'py')).toEqual(['E2:2'])
  })

  it('ignore les commentaires', () => {
    expect(ids('// a = a.concat(b)\n/* JSON.parse(JSON.stringify(x)) */')).toEqual([])
  })
})

describe('GreenSkill bench', () => {
  it('refuse un gain quand les sorties diffèrent', async () => {
    const cas = { tailles: [10, 100], repetitions: 1, preparer: (n) => [...Array(n).keys()], avant: (a) => a.map((x) => x * 2), apres: (a) => a.map((x) => x * 2).slice(1) }
    const lignes = await bench(cas)
    expect(lignes).toHaveLength(1)
    expect(lignes[0].identique).toBe(false)
  })

  it('accepte une correction équivalente', async () => {
    const cas = { tailles: [50], repetitions: 1, preparer: (n) => [...Array(n).keys()], avant: (a) => a.reduce((acc, x) => [...acc, x], []), apres: (a) => a.slice() }
    expect((await bench(cas))[0].identique).toBe(true)
  })
})
