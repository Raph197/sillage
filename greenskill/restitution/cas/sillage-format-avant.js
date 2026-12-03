// Affichage des dates en heure de Paris ; les données restent en UTC (ISO 8601).
export function formatLocal(iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    timeZone: 'Europe/Paris',
    dateStyle: 'short',
    timeStyle: 'short',
  })
}
