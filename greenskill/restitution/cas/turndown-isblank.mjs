// Motif recopié de turndown/src/node.js (Node, isBlank, flankingWhitespace) et utilities.js.
// Mini-DOM : textContent recalculé à chaque accès par concaténation récursive, comme domino et les navigateurs.
class N {
  constructor (nodeType, nodeName, value) { Object.assign(this, { nodeType, nodeName, nodeValue: value ?? null, childNodes: [], parentNode: null, firstChild: null, nextSibling: null, previousSibling: null }) }
  append (c) { const last = this.childNodes.at(-1); if (last) { last.nextSibling = c; c.previousSibling = last } else this.firstChild = c; c.parentNode = this; this.childNodes.push(c); return this }
  get textContent () { if (this.nodeType !== 1) return this.nodeValue; const s = []; (function rec (n) { for (const c of n.childNodes) c.nodeType === 3 ? s.push(c.nodeValue) : c.nodeType === 1 && rec(c) })(this); return s.join('') }
  getElementsByTagName (t) { if (this.nodeType !== 1) return []; const r = []; (function rec (n) { for (const c of n.childNodes) if (c.nodeType === 1) { if (c.nodeName === t) r.push(c); rec(c) } })(this); return r }
}
const el = (name, ...kids) => kids.reduce((e, k) => e.append(typeof k === 'string' ? new N(3, '#text', k) : k), new N(1, name))
const comment = (t) => new N(8, '#comment', t)

const blockElements = ['ADDRESS', 'ARTICLE', 'ASIDE', 'AUDIO', 'BLOCKQUOTE', 'BODY', 'CANVAS', 'CENTER', 'DD', 'DIR', 'DIV', 'DL', 'DT', 'FIELDSET', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM', 'FRAMESET', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HGROUP', 'HR', 'HTML', 'ISINDEX', 'LI', 'MAIN', 'MENU', 'NAV', 'NOFRAMES', 'NOSCRIPT', 'OL', 'OUTPUT', 'P', 'PRE', 'SECTION', 'TABLE', 'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD', 'TR', 'UL']
const voidElements = ['AREA', 'BASE', 'BR', 'COL', 'COMMAND', 'EMBED', 'HR', 'IMG', 'INPUT', 'KEYGEN', 'LINK', 'META', 'PARAM', 'SOURCE', 'TRACK', 'WBR']
const meaningful = ['A', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TH', 'TD', 'IFRAME', 'SCRIPT', 'AUDIO', 'VIDEO']
const is = (node, t) => t.indexOf(node.nodeName) >= 0
const has = (node, t) => node.getElementsByTagName && t.some((x) => node.getElementsByTagName(x).length)
const isBlock = (n) => is(n, blockElements)

function isBlankAvant (node) {
  return !is(node, voidElements) && !is(node, meaningful) && /^\s*$/i.test(node.textContent) && !has(node, voidElements) && !has(node, meaningful)
}
function isBlankApres (node) {
  return !is(node, voidElements) && !is(node, meaningful) && isWhitespaceOnly(node) && !has(node, voidElements) && !has(node, meaningful)
}
// copie exacte de la fonction ajoutée dans node.js
function isWhitespaceOnly (node) {
  if (node.nodeType !== 1) return /^\s*$/i.test(node.textContent)
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 ? !isWhitespaceOnly(child) : (child.nodeType === 3 || child.nodeType === 4) && !/^\s*$/.test(child.nodeValue)) return false
  }
  return true
}

function edgeWhitespace (string) {
  const m = string.match(/^(([ \t\r\n]*)(\s*))(?:(?=\S)[\s\S]*\S)?((\s*?)([ \t\r\n]*))$/)
  return { leading: m[1], leadingAscii: m[2], leadingNonAscii: m[3], trailing: m[4], trailingNonAscii: m[5], trailingAscii: m[6] }
}
function isFlanked (side, node) {
  const sibling = side === 'left' ? node.previousSibling : node.nextSibling
  const re = side === 'left' ? / $/ : /^ /
  if (sibling) {
    if (sibling.nodeType === 3) return re.test(sibling.nodeValue)
    if (sibling.nodeType === 1 && !isBlock(sibling)) return re.test(sibling.textContent)
  }
}
function flanking (node) {
  if (node.isBlock) return { leading: '', trailing: '' }
  const e = edgeWhitespace(node.textContent)
  if (e.leadingAscii && isFlanked('left', node)) e.leading = e.leadingNonAscii
  if (e.trailingAscii && isFlanked('right', node)) e.trailing = e.trailingNonAscii
  return { leading: e.leading, trailing: e.trailing }
}
// process() de turndown construit Node() pour chaque nœud, parents avant enfants
function run (root, isBlank) {
  const out = []
  ;(function walk (parent) {
    for (const node of parent.childNodes) {
      node.isBlock = isBlock(node)
      node.isBlank = isBlank(node)
      node.flankingWhitespace = flanking(node)
      out.push(node.isBlank, node.flankingWhitespace.leading, node.flankingWhitespace.trailing)
      walk(node)
    }
  })(root)
  return out
}

export const tailles = [100, 1000, 10000] // paragraphes : article de blog, longue doc, export complet
export function preparer (n) {
  const sections = []
  for (let s = 0; s < n / 10; s++) {
    const ps = []
    for (let i = 0; i < 10; i++) ps.push(el('P', 'Texte du paragraphe ' + i + ' avec ', el('EM', ' un mot '), ' puis ', el('A', 'un lien'), ' et la suite. '))
    sections.push(el('SECTION', '\n  ', el('H2', 'Titre ' + s), '\n', el('DIV', el('DIV', ...ps)), el('P', '  '), el('DIV', ' ', el('SPAN', '\n'), comment(' x ')), el('DIV', el('IMG')), el('TABLE', el('TBODY', el('TR', el('TD')))), '\n'))
  }
  return el('BODY', el('DIV', el('MAIN', el('ARTICLE', ...sections))))
}
export const avant = (root) => run(root, isBlankAvant)
export const apres = (root) => run(root, isBlankApres)
export const repetitions = 21
