// Motif recopié de mustache.js : Context et Context.prototype.lookup (commentaires retirés).
function isFunction (o) { return typeof o === 'function' }
function hasProperty (obj, p) { return obj != null && typeof obj === 'object' && (p in obj) }
function primitiveHasOwnProperty (pr, p) { return pr != null && typeof pr !== 'object' && pr.hasOwnProperty && pr.hasOwnProperty(p) }
function mk (lookup) {
  function Context (view, parent) { this.view = view; this.cache = { '.': this.view }; this.parent = parent }
  Context.prototype.lookup = lookup
  return Context
}
const CAvant = mk(function lookup (name) {
  var cache = this.cache; var value
  if (cache.hasOwnProperty(name)) { value = cache[name] } else {
    var context = this, intermediateValue, names, index, lookupHit = false
    while (context) {
      if (name.indexOf('.') > 0) {
        intermediateValue = context.view; names = name.split('.'); index = 0
        while (intermediateValue != null && index < names.length) {
          if (index === names.length - 1) lookupHit = (hasProperty(intermediateValue, names[index]) || primitiveHasOwnProperty(intermediateValue, names[index]))
          intermediateValue = intermediateValue[names[index++]]
        }
      } else { intermediateValue = context.view[name]; lookupHit = hasProperty(context.view, name) }
      if (lookupHit) { value = intermediateValue; break }
      context = context.parent
    }
    cache[name] = value
  }
  if (isFunction(value)) value = value.call(this.view)
  return value
})
const CApres = mk(function lookup (name) {
  var cache = this.cache; var value
  if (cache.hasOwnProperty(name)) { value = cache[name] } else {
    var context = this, intermediateValue, names = name.indexOf('.') > 0 && name.split('.'), index, lookupHit = false
    while (context) {
      if (names) {
        intermediateValue = context.view; index = 0
        while (intermediateValue != null && index < names.length) {
          if (index === names.length - 1) lookupHit = (hasProperty(intermediateValue, names[index]) || primitiveHasOwnProperty(intermediateValue, names[index]))
          intermediateValue = intermediateValue[names[index++]]
        }
      } else { intermediateValue = context.view[name]; lookupHit = hasProperty(context.view, name) }
      if (lookupHit) { value = intermediateValue; break }
      context = context.parent
    }
    cache[name] = value
  }
  if (isFunction(value)) value = value.call(this.view)
  return value
})
// Rendu de {{#items}}{{#tags}}{{.}} {{name}} {{user.name}} {{site.title}} {{site.missing.x}}{{/tags}}{{/items}} : un Context par élément de section
const NAMES = ['.', 'name', 'user.name', 'site.title', 'site.missing.x', 'length']
function render (C, view) {
  const root = new C(view), out = []
  for (const item of view.items) {
    const ci = new C(item, root)
    for (const tag of item.tags) { const ct = new C(tag, ci); for (const n of NAMES) out.push(ct.lookup(n)) }
  }
  return out
}
export const tailles = [1000, 10000, 100000]
export function preparer (n) {
  const items = []
  for (let i = 0; i < n / 4; i++) items.push({ name: 'n' + i, user: { name: 'u' + i }, tags: ['a', 'b', 'c', 'd'] })
  return { site: { title: 'T' }, items }
}
export const avant = (v) => render(CAvant, v)
export const apres = (v) => render(CApres, v)
export const repetitions = 21
