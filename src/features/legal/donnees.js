// Droits d'accès et d'effacement : tout ce que Sillage garde sur l'appareil commence par « sillage. ».
const PREFIXE = 'sillage.'
const cles = () => Object.keys(localStorage).filter((k) => k.startsWith(PREFIXE))

export function exporterDonnees() {
  return Object.fromEntries(
    cles().map((k) => {
      const brut = localStorage.getItem(k)
      try {
        return [k, JSON.parse(brut)]
      } catch {
        return [k, brut]
      }
    }),
  )
}

export function effacerDonnees() {
  const ks = cles()
  ks.forEach((k) => localStorage.removeItem(k))
  return ks.length
}
