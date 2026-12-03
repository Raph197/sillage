// Affichage des dates en heure de Paris ; les données restent en UTC (ISO 8601).
// Un seul formateur : toLocaleString avec options en reconstruit un à chaque appel (≈ 60 µs, une ligne de tableau).
const PARIS = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' })

export function formatLocal(iso) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? 'Invalid Date' : PARIS.format(d) // même sortie que toLocaleString sur une date invalide
}
